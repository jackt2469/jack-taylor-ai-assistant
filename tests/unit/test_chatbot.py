# Offline tests for backend/chatbot.py (OpenAI client is mocked).
import os
import subprocess
import sys
from pathlib import Path

from backend import chatbot
from tests.conftest import make_response


def test_ask_jack_returns_output_text(mock_client):
    mock_client.responses.create.return_value = make_response(answer="Hello from Jack's assistant")

    assert chatbot.ask_jack("Who is Jack?") == "Hello from Jack's assistant"


def test_request_parameters_are_deterministic_and_grounded(mock_client):
    chatbot.ask_jack("What tools does Jack use?")

    kwargs = mock_client.responses.create.call_args.kwargs
    assert kwargs["model"] == chatbot.MODEL
    assert kwargs["input"] == "What tools does Jack use?"
    assert kwargs["temperature"] == 0
    assert kwargs["instructions"] == chatbot.SYSTEM_PROMPT
    assert kwargs["tools"] == [{"type": "file_search", "vector_store_ids": ["vs_test123"]}]
    assert "file_search_call.results" in kwargs["include"]


def test_detailed_response_includes_model_and_retrieval(mock_client):
    mock_client.responses.create.return_value = make_response(
        answer="Answer",
        model="gpt-4.1-mini-2025-04-14",
        results=[
            {"filename": "jack-taylor-profile.md", "score": 0.91, "text": "Senior Quality Engineer"},
            {"filename": "jack_taylor_interview_stories.md", "score": 0.55, "text": "STAR"},
        ],
    )

    result = chatbot.ask_jack_detailed("Who is Jack?")

    assert result["answer"] == "Answer"
    assert result["model"] == "gpt-4.1-mini-2025-04-14"
    assert [r["filename"] for r in result["retrieved"]] == [
        "jack-taylor-profile.md",
        "jack_taylor_interview_stories.md",
    ]
    assert result["retrieved"][0]["score"] == 0.91


def test_no_file_search_results_gives_empty_retrieval(mock_client):
    assert chatbot.ask_jack_detailed("Hi")["retrieved"] == []


def test_model_falls_back_to_configured_model(mock_client):
    mock_client.responses.create.return_value = make_response(model=None)

    assert chatbot.ask_jack_detailed("Hi")["model"] == chatbot.MODEL


def test_system_prompt_contains_guardrails():
    prompt = chatbot.SYSTEM_PROMPT
    assert "Never invent experience, skills or achievements" in prompt
    assert "cannot confirm" in prompt
    assert "Do not expose personal contact information" in prompt


def test_importing_main_needs_no_api_key():
    """The app must import cleanly with no OpenAI credentials (e.g. in CI)."""
    env = {k: v for k, v in os.environ.items() if not k.startswith("OPENAI_")}
    env["OPENAI_API_KEY"] = ""  # load_dotenv never overrides an existing var

    result = subprocess.run(
        [sys.executable, "-c", "import backend.main"],
        cwd=Path(__file__).resolve().parents[2],
        env=env,
        capture_output=True,
        text=True,
    )

    assert result.returncode == 0, result.stderr


def _bad_request(message):
    from unittest.mock import MagicMock

    from openai import BadRequestError

    return BadRequestError(message, response=MagicMock(status_code=400), body=None)


def test_falls_back_when_model_rejects_temperature(mock_client):
    mock_client.responses.create.side_effect = [
        _bad_request("Unsupported parameter: 'temperature' is not supported with this model."),
        make_response(answer="Fallback answer"),
    ]

    result = chatbot.ask_jack_detailed("Who is Jack?")

    assert result["answer"] == "Fallback answer"
    assert result["temperature"] is None
    first, second = mock_client.responses.create.call_args_list
    assert first.kwargs["temperature"] == 0
    assert "temperature" not in second.kwargs


def test_other_bad_requests_are_not_swallowed(mock_client):
    mock_client.responses.create.side_effect = _bad_request("Invalid vector store")

    import pytest

    with pytest.raises(Exception, match="Invalid vector store"):
        chatbot.ask_jack_detailed("Who is Jack?")
    assert mock_client.responses.create.call_count == 1


def test_check_config_reports_missing_variables(monkeypatch):
    import pytest

    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.delenv("OPENAI_VECTOR_STORE_ID", raising=False)

    with pytest.raises(RuntimeError, match="OPENAI_API_KEY, OPENAI_VECTOR_STORE_ID"):
        chatbot.check_config()


def test_missing_vector_store_fails_clearly(mock_client, monkeypatch):
    import pytest

    monkeypatch.delenv("OPENAI_VECTOR_STORE_ID")

    with pytest.raises(RuntimeError, match="OPENAI_VECTOR_STORE_ID"):
        chatbot.ask_jack("Who is Jack?")
    mock_client.responses.create.assert_not_called()
