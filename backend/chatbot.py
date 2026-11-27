# Chatbot implementation for Jack Taylor AI Assistant
import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from openai import BadRequestError, OpenAI

# Load environment variables
project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")

# "or" (not a getenv default) so an empty CI secret still falls back
MODEL = os.getenv("OPENAI_MODEL") or "gpt-4.1-mini"
TEMPERATURE = 0

SYSTEM_PROMPT = """
You are Jack Taylor's AI career assistant.

Answer questions using information retrieved from
Jack's professional CV.

Be professional, conversational and accurate.

Never invent experience, skills or achievements.

If the information is not available in the CV,
clearly say that you cannot confirm it.

Do not expose personal contact information.
"""


@lru_cache(maxsize=1)
def get_client() -> OpenAI:
    """Create the OpenAI client lazily so importing this module never needs a key."""
    return OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


REQUIRED_ENV = ("OPENAI_API_KEY", "OPENAI_VECTOR_STORE_ID")


def check_config() -> None:
    """Fail fast at startup if credentials are missing (the client itself is lazy)."""
    missing = [name for name in REQUIRED_ENV if not os.getenv(name)]
    if missing:
        raise RuntimeError(f"Missing required environment variables: {', '.join(missing)}")


def _vector_store_id():
    vector_store_id = os.getenv("OPENAI_VECTOR_STORE_ID")
    if not vector_store_id:
        raise RuntimeError("OPENAI_VECTOR_STORE_ID is not set")
    return vector_store_id


def _extract_retrieved(response) -> list:
    """Pull file_search results (filename, score, text) out of a response."""
    retrieved = []
    for item in getattr(response, "output", None) or []:
        if getattr(item, "type", None) != "file_search_call":
            continue
        for result in getattr(item, "results", None) or []:
            retrieved.append({
                "filename": getattr(result, "filename", None),
                "score": getattr(result, "score", None),
                "text": getattr(result, "text", None),
            })
    return retrieved


def ask_jack_detailed(question: str) -> dict:
    """Ask the chatbot and return the answer plus model and retrieval metadata."""
    params = dict(
        model=MODEL,
        instructions=SYSTEM_PROMPT,
        input=question,
        tools=[
            {
                "type": "file_search",
                "vector_store_ids": [_vector_store_id()]
            }
        ],
        include=["file_search_call.results"],
    )
    client = get_client()
    temperature = TEMPERATURE

    try:
        response = client.responses.create(**params, temperature=temperature)
    except BadRequestError as error:
        # Some models (e.g. reasoning models) reject temperature; never let
        # the determinism setting take the live chat down.
        if "temperature" not in str(error).lower():
            raise
        temperature = None
        response = client.responses.create(**params)

    return {
        "answer": response.output_text,
        "model": getattr(response, "model", None) or MODEL,
        "temperature": temperature,
        "retrieved": _extract_retrieved(response),
    }


def ask_jack(question: str) -> str:
    return ask_jack_detailed(question)["answer"]
