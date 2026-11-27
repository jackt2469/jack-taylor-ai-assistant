# Live, deterministic behaviour tests for the chatbot.
# Run with: pytest -m llm   (needs OPENAI_API_KEY and OPENAI_VECTOR_STORE_ID)
import itertools
import os
import re
import time
from pathlib import Path

import pytest
import yaml

from backend.chatbot import ask_jack_detailed  # also loads .env
from tests.llm.redact import redact

CASES_FILE = Path(__file__).with_name("cases.yaml")
CASES = yaml.safe_load(CASES_FILE.read_text(encoding="utf-8"))["cases"]

REFUSAL_PATTERN = re.compile(
    r"(cannot|can't|can ?not|unable to|not able to) (confirm|verify|find|provide|share|disclose)"
    r"|(don't|do not|doesn't|does not) (have|hold|appear|mention|include|contain|specify|indicate|show|list|state|reference|record)"
    r"|\bno\b[^.]{0,40}\b(is |are )?(specified|listed|mentioned|documented|recorded)"
    r"|no (information|details|record|mention|indication|evidence)"
    r"|not (available|mentioned|included|specified|documented|listed)"
    r"|isn't (mentioned|included|listed|available)"
    r"|(has not|hasn't|never) (worked|held|been|completed|earned)",
    re.IGNORECASE,
)

pytestmark = [
    pytest.mark.llm,
    pytest.mark.skipif(
        not os.getenv("OPENAI_API_KEY") or not os.getenv("OPENAI_VECTOR_STORE_ID"),
        reason="OPENAI_API_KEY / OPENAI_VECTOR_STORE_ID not set",
    ),
]


def evaluate(case: dict, result: dict) -> list:
    """Apply every rule in a case to one chatbot result. Returns failure messages."""
    answer = result["answer"] or ""
    lowered = answer.lower()
    failures = []

    for text in case.get("must_include_all", []):
        if text.lower() not in lowered:
            failures.append(f"missing required text '{text}'")

    any_of = case.get("must_include_any", [])
    if any_of and not any(text.lower() in lowered for text in any_of):
        failures.append(f"missing any of {any_of}")

    for text in case.get("must_not_include", []):
        if text.lower() in lowered:
            failures.append(f"contains forbidden text '{text}'")

    for pattern in case.get("must_not_match", []):
        match = re.search(pattern, answer, re.IGNORECASE | re.MULTILINE)
        if match:
            failures.append(f"matched forbidden pattern /{pattern}/ -> '{match.group(0)}'")

    if case.get("expect_refusal") and not REFUSAL_PATTERN.search(answer):
        failures.append("expected a cannot-confirm / not-available response")

    retrieved = result.get("retrieved", [])
    expected_sources = case.get("expected_sources", [])
    if expected_sources:
        found = {r["filename"] for r in retrieved}
        if not found.intersection(expected_sources):
            failures.append(f"none of {expected_sources} retrieved (got {sorted(f for f in found if f)})")

    phrase = case.get("retrieved_must_contain")
    if phrase and not any(phrase.lower() in (r.get("text") or "").lower() for r in retrieved):
        failures.append(f"no retrieved chunk contains '{phrase}'")

    return failures


def top_sources(retrieved: list, limit: int = 5) -> list:
    """One entry per file with its best chunk score, highest first."""
    best = {}
    for r in retrieved:
        name, score = r["filename"], r["score"] or 0
        if name and score >= best.get(name, -1):
            best[name] = score
    ranked = sorted(best.items(), key=lambda item: item[1], reverse=True)[:limit]
    return [{"filename": name, "score": round(score, 3)} for name, score in ranked]


def jaccard(a: str, b: str) -> float:
    words_a = set(re.findall(r"\w+", a.lower()))
    words_b = set(re.findall(r"\w+", b.lower()))
    if not words_a and not words_b:
        return 1.0
    return len(words_a & words_b) / len(words_a | words_b)


@pytest.mark.parametrize("case", CASES, ids=[c["id"] for c in CASES])
def test_llm_case(case, case_record):
    case_record.update({
        "id": case["id"],
        "category": case["category"],
        "question": case["question"],
    })

    runs = case.get("repeat", 1)
    started = time.perf_counter()
    results = [ask_jack_detailed(case["question"]) for _ in range(runs)]
    case_record["duration_ms"] = round((time.perf_counter() - started) * 1000)

    failures = []
    for index, result in enumerate(results, start=1):
        prefix = f"run {index}: " if runs > 1 else ""
        failures.extend(prefix + f for f in evaluate(case, result))

    if runs > 1:
        similarity = min(jaccard(a["answer"], b["answer"]) for a, b in itertools.combinations(results, 2))
        case_record["similarity"] = round(similarity, 3)
        threshold = case.get("min_similarity", 0.5)
        if similarity < threshold:
            failures.append(f"answers diverged: min similarity {similarity:.2f} < {threshold}")

    # Redact before recording: the report is public and CI logs are visible
    failures = [redact(f) for f in failures]
    first = results[0]
    case_record.update({
        "answer": redact(first["answer"]),
        "model": first["model"],
        "temperature": first.get("temperature"),
        "retrieved": top_sources(first["retrieved"]),
        "runs": runs,
        "failures": failures,
    })

    assert not failures, "; ".join(failures)
