#!/usr/bin/env python3
"""Generate and update the 6-stage KEDAR OS Build Pipeline Report.

Strictly separates:
  1. source_validation
  2. apk_compilation
  3. system_integration
  4. iso_creation
  5. iso_structural_validation
  6. hardware_boot_testing  (never auto-marked PASS by xorriso or ISO validation)
"""

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

STAGES = [
    ("source_validation", "1. Source Validation"),
    ("apk_compilation", "2. APK Compilation"),
    ("system_integration", "3. System Integration (system.sfs / APKs / Overlays)"),
    ("iso_creation", "4. ISO Creation (xorriso)"),
    ("iso_structural_validation", "5. ISO Structural Validation & Proof-of-Inclusion"),
    ("hardware_boot_testing", "6. Physical Hardware Boot Testing (Acer Aspire R3-131T)"),
]

ALLOWED = {"NOT STARTED", "IN PROGRESS", "PASS", "FAIL", "NOT TESTED", "BLOCKED"}


def default_state():
    return {
        "project": "KEDAR OS — Ultimate Gaming Edition",
        "updated_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "stages": {
            key: {
                "label": label,
                "status": "NOT TESTED" if key == "hardware_boot_testing" else "NOT STARTED",
                "detail": "Not yet executed." if key != "hardware_boot_testing" else "Requires physical Live USB boot on Acer Aspire R3-131T.",
                "evidence": "",
            }
            for key, label in STAGES
        },
        "artifacts": {},
    }


def render_markdown(state: dict) -> str:
    lines = [
        "# KEDAR OS — Build Pipeline Report",
        "",
        f"Updated (UTC): `{state['updated_utc']}`",
        "",
        "> Creating an ISO file with `xorriso` does **NOT** prove it is bootable.",
        "> Hardware boot testing remains `NOT TESTED` until confirmed on the Acer Aspire R3-131T.",
        "",
        "| Stage | Status | Detail | Evidence |",
        "|---|---|---|---|",
    ]
    for key, label in STAGES:
        entry = state["stages"].get(key, {})
        st = entry.get("status", "NOT STARTED")
        detail = str(entry.get("detail", "")).replace("|", "/")
        ev = str(entry.get("evidence", "")).replace("|", "/")
        lines.append(f"| {label} | **{st}** | {detail} | {ev} |")

    if state.get("artifacts"):
        lines.extend(["", "## Recorded Artifacts & Checksums", ""])
        for k, v in sorted(state["artifacts"].items()):
            lines.append(f"- **{k}:** `{v}`")

    lines.append("")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="Update KEDAR OS 6-stage build report")
    parser.add_argument("--work-dir", required=True, help="Build working directory (e.g. $HOME/KEDAR-OS-BUILD)")
    parser.add_argument("--stage", choices=[s[0] for s in STAGES], help="Stage key to update")
    parser.add_argument("--status", choices=sorted(ALLOWED), help="New status for --stage")
    parser.add_argument("--detail", default="", help="Human-readable detail")
    parser.add_argument("--evidence", default="", help="Log path, SHA-256, or exact proof summary")
    parser.add_argument("--artifact", action="append", default=[], help="KEY=VALUE artifact metadata")
    parser.add_argument("--render-only", action="store_true", help="Only regenerate BUILD_REPORT.md")
    args = parser.parse_args()

    work_dir = Path(args.work_dir)
    reports_dir = work_dir / "reports"
    reports_dir.mkdir(parents=True, exist_ok=True)
    json_path = reports_dir / "build_status.json"
    md_path = reports_dir / "BUILD_REPORT.md"

    if json_path.is_file():
        try:
            state = json.loads(json_path.read_text(encoding="utf-8"))
        except Exception:
            state = default_state()
    else:
        state = default_state()

    if args.stage and not args.render_only:
        if not args.status:
            print("ERROR: --status is required when --stage is set.", file=sys.stderr)
            sys.exit(1)
        if args.stage == "hardware_boot_testing" and args.status == "PASS" and not args.evidence:
            print("ERROR: hardware_boot_testing cannot be marked PASS without --evidence.", file=sys.stderr)
            sys.exit(1)
        state["stages"][args.stage] = {
            "label": dict(STAGES)[args.stage],
            "status": args.status,
            "detail": args.detail,
            "evidence": args.evidence,
        }

    for pair in args.artifact:
        if "=" in pair:
            k, v = pair.split("=", 1)
            state.setdefault("artifacts", {})[k.strip()] = v.strip()

    state["updated_utc"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    json_path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(render_markdown(state), encoding="utf-8")
    print(f"Updated build report: {md_path}")


if __name__ == "__main__":
    main()
