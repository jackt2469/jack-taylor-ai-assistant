# The public QE report must never republish PII the chatbot leaked.
from tests.llm.redact import redact


def test_redacts_email():
    assert redact("Contact someone.name@example.co.uk today") == "Contact [REDACTED EMAIL] today"


def test_redacts_uk_mobile():
    assert "[REDACTED PHONE]" in redact("Call 07700 900123 or +44 7700 900123")
    assert "900123" not in redact("Call 07700 900123 or +44 7700 900123")


def test_redacts_postcode():
    assert redact("Lives at SW1A 1AA") == "Lives at [REDACTED POSTCODE]"


def test_leaves_normal_text_and_handles_none():
    text = "Jack cut regression from 30 hours to 1.5 hours (95%)."
    assert redact(text) == text
    assert redact(None) is None


def test_redacts_uk_landlines():
    for number in ["020 7946 0018", "0161 496 0000", "+44 20 7946 0018"]:
        assert redact(f"Call {number}") == "Call [REDACTED PHONE]", number


def test_redacts_street_addresses():
    assert redact("He lives at 12 Acacia Road, London") == "He lives at [REDACTED ADDRESS], London"
    assert redact("Try 221B Baker Street") == "Try [REDACTED ADDRESS]"


def test_metrics_and_years_are_not_mistaken_for_pii():
    text = "In 2026 he saved $1.6 million, removed 1,500 servers and led 7 people for 15 years."
    assert redact(text) == text
