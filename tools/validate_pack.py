"""Validate ZAM's authored package and acceptance fixtures using only stdlib."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]


def validate(root=ROOT):
    root = Path(root).resolve()
    pack = root / "skills/zam-promptos"
    errors = []
    router = pack / "SKILL.md"
    try:
        body = router.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        return {"ok": False, "errors": [f"Cannot read router: {exc}"]}
    header = re.match(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|$)", body, re.S)
    fields = {}
    if header:
        for line in header.group(1).splitlines():
            if ":" not in line:
                errors.append("Frontmatter must use the supported flat key: value format")
                continue
            key, value = line.split(":", 1)
            if key in fields:
                errors.append(f"Duplicate frontmatter key: {key}")
            fields[key] = value.strip()
    if fields.get("name") != "zam-promptos" or not fields.get("description"):
        errors.append("Router requires name: zam-promptos and a nonempty description")
    if len(body.splitlines()) > 150 or len(body.encode("utf-8")) > 8192:
        errors.append("Router exceeds 150 lines or 8192 bytes")
    for path in pack.rglob("*"):
        if path.is_symlink():
            errors.append(f"Symlink not supported in authored package: {path.name}")
        if not path.is_file() or path.suffix != ".md":
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            errors.append(f"Cannot read {path.name}: {exc}")
            continue
        for link in re.findall(r"\]\(([^)]+)\)", text):
            if "://" in link or link.startswith("#"):
                continue
            target = (path.parent / link.split("#", 1)[0]).resolve()
            if not target.is_relative_to(pack.resolve()) or not target.is_file():
                errors.append(f"Missing or escaping reference: {path.name}: {link}")
    try:
        cases = json.loads((root / "evals/cases.json").read_text(encoding="utf-8"))
        if not isinstance(cases, list) or len(cases) != 24:
            raise ValueError("Expected exactly 24 fixture objects")
        ids = set()
        counts = Counter()
        for case in cases:
            if not isinstance(case, dict):
                raise ValueError("Fixture is not an object")
            for key in ("id", "category", "request", "expected_route"):
                if not isinstance(case.get(key), str) or not case[key].strip():
                    raise ValueError(f"Missing/non-string fixture {key}")
            if case["id"] in ids:
                raise ValueError(f"Duplicate fixture id: {case['id']}")
            ids.add(case["id"])
            counts[case["category"]] += 1
            if case["expected_route"] not in {"generate", "optimize", "audit", "clarify", "unsupported"}:
                raise ValueError("Unsupported expected_route")
            for key in ("required_constraints", "prohibited_claims", "checks"):
                value = case.get(key)
                if not isinstance(value, list) or not value or not all(isinstance(x, str) and x.strip() for x in value):
                    raise ValueError(f"Invalid fixture list: {key}")
            if type(case.get("max_questions")) is not int or not 0 <= case["max_questions"] <= 3:
                raise ValueError("max_questions must be an integer from 0 to 3")
        if counts != Counter({"generate": 6, "optimize": 6, "audit": 6, "edge": 6}):
            raise ValueError("Expected six fixtures per category")
        blind = json.loads((root / "evals/inputs.json").read_text(encoding="utf-8"))
        if blind != [{"id": c["id"], "request": c["request"]} for c in cases]:
            raise ValueError("Blind inputs differ from acceptance cases")
    except (OSError, UnicodeError, ValueError, TypeError) as exc:
        errors.append(f"Fixtures: {exc}")
    return {"ok": not errors, "errors": errors, "router_lines": len(body.splitlines()),
            "router_bytes": len(body.encode("utf-8")), "scope": "structure only; not YAML conformance or behavior"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    args = parser.parse_args()
    report = validate(args.root)
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
