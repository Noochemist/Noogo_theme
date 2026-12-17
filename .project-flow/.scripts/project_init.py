#!/usr/bin/env python3
"""Initialize the project-level management area (`.project-flow/`).

The directory tree is parsed from `.templates/directory.md`; file contents are
rendered from same-path templates under `.templates/`. No paths are hardcoded
except the three fixed entry points: the tree template, the config template,
and the config target.

Usage:
    python3 .project-flow/.scripts/project_init.py [--root PATH] [--force] [--dry-run]
"""
from __future__ import annotations

import argparse
import re
from datetime import datetime
from pathlib import Path
from string import Template

SCRIPT_PATH = Path(__file__).resolve()
DEFAULT_ROOT = SCRIPT_PATH.parents[2]

TREE_TEMPLATE_NAME = "directory.md"
CONFIG_TEMPLATE_NAME = "config.yaml"
CONFIG_TARGET = Path("openspec") / "config.yaml"
ROOT_NODE = ".project-flow/"

NODE_RE = re.compile(r"^(?P<indent>(?:│\s{3}|\s{4})*)(?P<branch>├── |└── )(?P<name>.+)$")

DANGER_WARNING = """\
!!! DANGER / 危险 !!!
--force will overwrite ALL existing files under .project-flow/ and openspec/config.yaml.
This is an EXTREMELY dangerous action: ALL existing work and results will be overwritten.
--force 模式将覆盖所有既有文件；这是非常危险的动作，会覆盖所有既有成果。
"""
CONFIRM_PROMPT = "确定要继续吗？Are you sure you want to continue? [y/N]: "


def parse_tree(text: str) -> list[tuple[str, bool]]:
    """Return a list of (relative path, is_dir) from a box-drawing tree.

    Root node (`.project-flow/`) and non-node lines are ignored. Comments after `#`
    are stripped. Indentation is inferred from the prefix before the branch.
    """
    entries: list[tuple[str, bool]] = []
    stack: list[str] = []

    for raw in text.splitlines():
        line = raw.rstrip()
        if not line.strip():
            continue
        if line.strip().startswith("#") and NODE_RE.match(line) is None:
            continue

        match = NODE_RE.match(line)
        if not match:
            continue

        name = match.group("name").split("#", 1)[0].strip()
        if not name:
            continue

        if name == ROOT_NODE.strip("/"):
            stack = []
            continue

        indent = match.group("indent")
        # Each indentation segment ("│   " or "    ") occupies 4 columns.
        level = len(indent) // 4

        is_dir = name.endswith("/")
        clean = name.rstrip("/")

        stack = stack[:level]
        stack.append(clean)
        entries.append(("/".join(stack), is_dir))

    return entries


def build_context(root: Path, now: datetime) -> dict[str, str]:
    return {
        "PROJECT_NAME": root.name,
        "DATE": now.strftime("%Y-%m-%d"),
        "DATETIME": now.strftime("%Y-%m-%dT%H:%M:%S"),
        "YEAR": f"{now:%Y}",
        "MONTH": f"{now:%m}",
    }


def render(text: str, context: dict[str, str]) -> str:
    return Template(text).safe_substitute(context)


def write_target(path: Path, content: str, force: bool, dry_run: bool) -> str:
    existed = path.exists()
    if existed and not force:
        return "skip"
    if not dry_run:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    return "overwrote" if existed else "wrote"


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="project_init.py",
        description="Initialize the .project-flow/ management area from templates.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""\
How it works:
  The directory tree is read from .project-flow/.templates/directory.md. Each line
  creates a directory (ends with '/') or a file. File contents come from the
  same relative path under .project-flow/.templates/. The config template is copied
  to openspec/config.yaml. If files already exist, the script exits immediately
  unless --force is given; --force requires an explicit confirmation.

Examples:
  python3 .project-flow/.scripts/project_init.py            # create missing structure
  python3 .project-flow/.scripts/project_init.py --dry-run  # preview only, no writes
  python3 .project-flow/.scripts/project_init.py --force    # overwrite (with confirmation)
  python3 .project-flow/.scripts/project_init.py --root /path/to/project

Exit codes:
  0   success (or successful dry run)
  1   tree template not found, action cancelled, or files already exist
""",
    )
    parser.add_argument(
        "--root", type=Path, default=DEFAULT_ROOT, metavar="PATH",
        help="project root directory (default: auto-detected from script location)",
    )
    parser.add_argument(
        "--force", action="store_true",
        help="overwrite all existing files (requires explicit confirmation)",
    )
    parser.add_argument(
        "--dry-run", action="store_true",
        help="print planned actions without creating or writing any files",
    )
    args = parser.parse_args()

    root = args.root.resolve()
    project_dir = root / ".project-flow"
    templates_dir = project_dir / ".templates"
    tree_template = templates_dir / TREE_TEMPLATE_NAME
    config_template = templates_dir / CONFIG_TEMPLATE_NAME
    config_target = root / CONFIG_TARGET
    now = datetime.now()

    if not tree_template.is_file():
        print(f"ERROR: tree template not found: {tree_template}")
        return 1

    entries = parse_tree(tree_template.read_text(encoding="utf-8"))

    if args.force:
        for _ in range(2):
            print(DANGER_WARNING, end="")
        try:
            answer = input(CONFIRM_PROMPT)
        except (EOFError, KeyboardInterrupt):
            answer = ""
        if answer.strip().lower() not in {"y", "yes"}:
            print("Aborted: no files were changed.")
            return 1
    else:
        existing = [
            project_dir / rel_path
            for rel_path, is_dir in entries
            if not is_dir and (project_dir / rel_path).exists()
        ]
        if config_target.exists():
            existing.append(config_target)
        if existing:
            print("ERROR: files already exist; nothing was changed (use --force to overwrite):")
            for path in existing:
                print(f"  {path.relative_to(root)}")
            return 1

    context = build_context(root, now)
    counts = {"wrote": 0, "overwrote": 0, "skip": 0}

    for rel_path, is_dir in entries:
        target = project_dir / rel_path
        if is_dir:
            if not args.dry_run:
                target.mkdir(parents=True, exist_ok=True)
            print(f"dir   {target.relative_to(root)}")
            continue

        tpl = templates_dir / rel_path
        if not tpl.is_file():
            print(f"WARN: template missing for {rel_path}; skipping")
            counts["skip"] += 1
            continue
        content = render(tpl.read_text(encoding="utf-8"), context)
        status = write_target(target, content, args.force, args.dry_run)
        counts[status] += 1
        print(f"{status:9} {target.relative_to(root)}")

    if config_template.is_file():
        content = render(config_template.read_text(encoding="utf-8"), context)
        status = write_target(config_target, content, args.force, args.dry_run)
        counts[status] += 1
        print(f"{status:9} {config_target.relative_to(root)}")
    else:
        print(f"WARN: config template missing: {config_template}")

    print(f"\nSummary: wrote={counts['wrote']} overwritten={counts['overwrote']} skipped={counts['skip']}")
    if args.dry_run:
        print("(dry run: no files were changed)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
