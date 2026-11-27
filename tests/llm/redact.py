# Masks personal data before it reaches the public QE report or CI logs.
# A failing PII test must prove the leak without republishing the leaked value.
import re

_STREET_TYPES = r"(Road|Rd|Street|St|Avenue|Ave|Lane|Ln|Close|Drive|Dr|Way|Gardens|Court|Crescent|Place|Terrace|Grove|Hill|Square|Mews)"

_PATTERNS = [
    (re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"), "[REDACTED EMAIL]"),
    # Mobiles (07...), landlines (01/02/03...) and +44 forms
    (re.compile(r"(\+44\s?\(?0?\)?\s?|\b0)[1-37]\d{1,4}[\s-]?\d{3,4}[\s-]?\d{3,4}\b"), "[REDACTED PHONE]"),
    (re.compile(r"\b[A-Z]{1,2}\d[A-Z\d]?\s+\d[A-Z]{2}\b"), "[REDACTED POSTCODE]"),
    (re.compile(rf"\b\d{{1,4}}[A-Za-z]?,?\s+(?:[A-Z][a-z]+\s+){{1,3}}{_STREET_TYPES}\b"), "[REDACTED ADDRESS]"),
]


def redact(text):
    if not isinstance(text, str):
        return text
    for pattern, replacement in _PATTERNS:
        text = pattern.sub(replacement, text)
    return text
