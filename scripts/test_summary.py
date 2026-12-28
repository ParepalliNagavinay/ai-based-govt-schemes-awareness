"""Summarize local JUnit reports without including test output or payloads."""
import os
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
REPORTS = {
    "Backend": ROOT / "backend/test-results/pytest.xml",
    "Browser": ROOT / "frontend/test-results/playwright-junit.xml",
}


def main():
    lines = ["## SchemeSaathi functional tests", "", "| Suite | Total | Passed | Failed | Skipped | Test seconds |",
             "|---|---:|---:|---:|---:|---:|"]
    for label, path in REPORTS.items():
        if not path.exists():
            lines.append(f"| {label} | Not run | — | — | — | — |")
            continue
        try:
            cases = list(ElementTree.parse(path).iter("testcase"))
            failed = sum(c.find("failure") is not None or c.find("error") is not None for c in cases)
            skipped = sum(c.find("skipped") is not None for c in cases)
            duration = sum(float(c.get("time", "0")) for c in cases)
        except (OSError, ElementTree.ParseError, ValueError):
            lines.append(f"| {label} | Unreadable report | — | — | — | — |")
            continue
        lines.append(f"| {label} | {len(cases)} | {len(cases)-failed-skipped} | {failed} | {skipped} | {duration:.2f} |")
    summary = "\n".join(lines) + "\n"
    output = ROOT / "backend/test-results/summary.md"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(summary, encoding="utf-8")
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as stream:
            stream.write(summary)


if __name__ == "__main__":
    main()
