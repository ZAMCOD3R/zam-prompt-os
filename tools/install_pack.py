"""Install/remove a project-local ZAM copy; refuse collisions and edited files."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

SOURCE = Path(__file__).resolve().parents[1] / "skills/zam-promptos"
RELATIVE = Path(".agents/skills/zam-promptos")
MANIFEST = Path(".agents/zam-promptos-install.json")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checked(root, relative):
    relative = Path(relative)
    if relative.is_absolute() or ".." in relative.parts:
        raise ValueError(f"Unsafe relative path: {relative}")
    target = root / relative
    if not target.resolve().is_relative_to(root):
        raise ValueError(f"Path escapes project: {relative}")
    for path in (target, *target.parents):
        if path == root:
            break
        linked = path.is_symlink() or (hasattr(path, "is_junction") and path.is_junction())
        if linked:
            raise ValueError(f"Linked destination refused: {path}")
    return target


def install(root, source=SOURCE):
    root = Path(root).resolve()
    if not root.is_dir():
        raise ValueError("Project root must already be a directory")
    source = Path(source).resolve()
    files = []
    for path in sorted(source.rglob("*")):
        if path.is_symlink():
            raise ValueError("Source symlinks are unsupported")
        if path.is_file():
            relative = (RELATIVE / path.relative_to(source)).as_posix()
            files.append((relative, path.read_bytes()))
    if not files or not (source / "SKILL.md").is_file():
        raise ValueError("Source lacks SKILL.md")
    manifest = checked(root, MANIFEST)
    if manifest.exists():
        old = json.loads(manifest.read_text(encoding="utf-8"))
        expected = {rel: digest(data) for rel, data in files}
        if old.get("files") != expected:
            raise ValueError("Existing installation differs; preserve edits and remove it before reinstalling")
        verify_owned(root, old)
        return {"status": "already-installed", "files": len(files)}
    target = checked(root, RELATIVE)
    if target.exists():
        raise ValueError("Unmanaged destination exists; no overwrite performed")
    for relative, _ in files:
        if checked(root, relative).exists():
            raise ValueError(f"Collision: {relative}")
    created = []
    try:
        for relative, data in files:
            path = checked(root, relative)
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as stream:
                stream.write(data)
            created.append((path, digest(data)))
            if digest(path.read_bytes()) != digest(data):
                raise ValueError(f"Written hash mismatch: {relative}")
        manifest.parent.mkdir(parents=True, exist_ok=True)
        with manifest.open("x", encoding="utf-8") as stream:
            json.dump({"skill": "zam-promptos", "files": {r: digest(d) for r, d in files}}, stream, indent=2)
    except Exception:
        for path, expected in reversed(created):
            if path.is_file() and digest(path.read_bytes()) == expected:
                path.unlink()
        raise
    return {"status": "installed", "files": len(files)}


def verify_owned(root, manifest):
    files = manifest.get("files")
    if manifest.get("skill") != "zam-promptos" or not isinstance(files, dict) or not files:
        raise ValueError("Invalid ownership manifest")
    paths = []
    for relative, expected in files.items():
        path = checked(root, relative)
        if not path.is_relative_to(root / RELATIVE) or not path.is_file():
            raise ValueError(f"Missing or foreign owned file: {relative}")
        if digest(path.read_bytes()) != expected:
            raise ValueError(f"Edited file preserved: {relative}")
        paths.append(path)
    return paths


def uninstall(root):
    root = Path(root).resolve()
    manifest = checked(root, MANIFEST)
    owned = json.loads(manifest.read_text(encoding="utf-8"))
    paths = verify_owned(root, owned)  # Preflight all files before deleting any.
    for path in paths:
        path.unlink()
    manifest.unlink()
    for directory in sorted({p.parent for p in paths}, key=lambda p: len(p.parts), reverse=True):
        while directory.is_relative_to(root / RELATIVE):
            try:
                directory.rmdir()  # Empty directories only; never recursive deletion.
            except OSError:
                break
            directory = directory.parent
    return {"status": "uninstalled", "files": len(paths), "unmanaged_files": "preserved"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["install", "uninstall"])
    parser.add_argument("--root", type=Path, default=SOURCE.parents[1])
    args = parser.parse_args()
    try:
        print(json.dumps(install(args.root) if args.action == "install" else uninstall(args.root), indent=2))
        return 0
    except (OSError, ValueError, TypeError) as exc:
        print(json.dumps({"status": "refused", "reason": str(exc)}))
        return 1


if __name__ == "__main__":
    sys.exit(main())
