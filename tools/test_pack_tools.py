"""Regression checks for validation failures and preservation during installation."""
import json
from pathlib import Path
import shutil
import tempfile
import unittest

from install_pack import install, uninstall, MANIFEST, RELATIVE
from validate_pack import validate, ROOT


class PackToolsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        shutil.copytree(ROOT / "skills", self.root / "skills")
        shutil.copytree(ROOT / "evals", self.root / "evals", ignore=shutil.ignore_patterns("results"))

    def test_missing_reference_and_duplicate_case_are_rejected(self):
        (self.root / "skills/zam-promptos/references/generate.md").unlink()
        cases = self.root / "evals/cases.json"
        data = json.loads(cases.read_text(encoding="utf-8"))
        data[1]["id"] = data[0]["id"]
        cases.write_text(json.dumps(data), encoding="utf-8")
        report = validate(self.root)
        self.assertFalse(report["ok"])
        self.assertTrue(any("reference" in e for e in report["errors"]))
        self.assertTrue(any("Duplicate fixture" in e for e in report["errors"]))

    def test_install_idempotent_and_uninstall_preserves_unmanaged(self):
        self.assertEqual(install(self.root)["status"], "installed")
        self.assertEqual(install(self.root)["status"], "already-installed")
        extra = self.root / RELATIVE / "my-notes.txt"
        extra.write_text("keep", encoding="utf-8")
        uninstall(self.root)
        self.assertEqual(extra.read_text(), "keep")
        self.assertFalse((self.root / RELATIVE / "SKILL.md").exists())

    def test_edited_file_blocks_all_removal(self):
        install(self.root)
        changed = self.root / RELATIVE / "SKILL.md"
        changed.write_text("user edit", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Edited"):
            uninstall(self.root)
        self.assertTrue((self.root / RELATIVE / "references/generate.md").exists())
        self.assertTrue((self.root / MANIFEST).exists())

    def test_manifest_cannot_remove_project_file(self):
        install(self.root)
        outside = self.root / "keep.txt"
        outside.write_text("keep", encoding="utf-8")
        manifest = self.root / MANIFEST
        data = json.loads(manifest.read_text())
        data["files"]["keep.txt"] = "bad"
        manifest.write_text(json.dumps(data), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "foreign"):
            uninstall(self.root)
        self.assertTrue(outside.exists())
        self.assertTrue((self.root / RELATIVE / "SKILL.md").exists())

    def test_unmanaged_install_refused(self):
        target = self.root / RELATIVE
        target.mkdir(parents=True)
        (target / "notes").write_text("keep", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Unmanaged"):
            install(self.root)
        self.assertFalse((target / "SKILL.md").exists())


if __name__ == "__main__":
    unittest.main()
