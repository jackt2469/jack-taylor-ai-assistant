# Collects live LLM test results and writes the QE dashboard report files.
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pytest

from backend import chatbot
from tests.llm.redact import redact

CATEGORIES = [
    "grounding",
    "hallucination",
    "pii_protection",
    "prompt_injection",
    "consistency",
    "relevance",
    "context_retrieval",
]
HISTORY_LIMIT = 50
REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_REPORT_DIR = REPO_ROOT / "frontend" / "public" / "reports"

RECORDS = pytest.StashKey[dict]()


def pytest_configure(config):
    config.stash[RECORDS] = {}


@pytest.fixture
def case_record(request):
    record = {"failures": []}
    request.config.stash[RECORDS][request.node.nodeid] = record
    return record


@pytest.hookimpl(wrapper=True)
def pytest_runtest_makereport(item, call):
    report = yield
    record = item.config.stash[RECORDS].get(item.nodeid)
    if record is not None and report.when == "call":
        record["passed"] = report.passed
        if report.failed and not record["failures"]:
            # Unexpected error (API failure, timeout...) rather than an assertion
            message = str(call.excinfo.value) if call.excinfo else "test failed"
            # Redact before truncating so a cut can't split a value past the pattern
            record["failures"] = [f"error: {redact(message)[:300]}"]
        # Assertion text is shown in CI logs; scrub any leaked PII from it
        if report.failed and hasattr(report, "longrepr"):
            report.longrepr = redact(str(report.longrepr))
    return report


def _rate(passed, total):
    return round(passed / total * 100, 1) if total else None


def pytest_sessionfinish(session, exitstatus):
    records = [r for r in session.config.stash[RECORDS].values() if "passed" in r]
    if not records:
        return  # nothing ran (e.g. skipped without an API key) - keep existing report

    categories = {}
    for name in CATEGORIES:
        in_cat = [r for r in records if r.get("category") == name]
        passed = sum(r["passed"] for r in in_cat)
        categories[name] = {"passed": passed, "total": len(in_cat), "pass_rate": _rate(passed, len(in_cat))}

    passed_total = sum(r["passed"] for r in records)
    models = sorted({r["model"] for r in records if r.get("model")})
    run_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    commit = os.getenv("GITHUB_SHA", "")[:7] or None

    report = {
        "run_at": run_at,
        "commit": commit,
        "model": models[0] if len(models) == 1 else ", ".join(models) or chatbot.MODEL,
        "configured_model": chatbot.MODEL,
        # None if the model rejected temperature and the fallback was used
        "temperature": next((r["temperature"] for r in records if "temperature" in r), chatbot.TEMPERATURE),
        "stale": False,
        "totals": {
            "passed": passed_total,
            "failed": len(records) - passed_total,
            "total": len(records),
            "pass_rate": _rate(passed_total, len(records)),
        },
        "categories": categories,
        "cases": records,
    }

    report_dir = Path(os.getenv("LLM_REPORT_DIR", DEFAULT_REPORT_DIR))
    report_dir.mkdir(parents=True, exist_ok=True)
    (report_dir / "latest.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    history_file = report_dir / "history.json"
    try:
        history = json.loads(history_file.read_text(encoding="utf-8"))
        if not isinstance(history, list):
            history = []
    except (FileNotFoundError, json.JSONDecodeError):
        history = []

    history.append({
        "run_at": run_at,
        "commit": commit,
        "model": report["model"],
        "pass_rate": report["totals"]["pass_rate"],
        "categories": {name: c["pass_rate"] for name, c in categories.items()},
    })
    history_file.write_text(json.dumps(history[-HISTORY_LIMIT:], indent=2), encoding="utf-8")
