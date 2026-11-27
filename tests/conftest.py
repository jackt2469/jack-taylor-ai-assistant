# Shared fixtures for the offline (mocked) test suite.
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

from backend import chatbot


def make_response(answer="Mocked answer", model="gpt-test-snapshot", results=None):
    """Build a fake Responses API object with an optional file_search_call item."""
    output = []
    if results is not None:
        output.append(SimpleNamespace(
            type="file_search_call",
            results=[SimpleNamespace(**r) for r in results],
        ))
    output.append(SimpleNamespace(type="message"))
    return SimpleNamespace(output_text=answer, model=model, output=output)


@pytest.fixture
def fake_env(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    monkeypatch.setenv("OPENAI_VECTOR_STORE_ID", "vs_test123")


@pytest.fixture
def mock_client(monkeypatch, fake_env):
    client = MagicMock()
    client.responses.create.return_value = make_response()
    monkeypatch.setattr(chatbot, "get_client", lambda: client)
    return client


@pytest.fixture
def api_client(mock_client):
    from fastapi.testclient import TestClient

    from backend.main import app

    app.state.limiter.reset()
    with TestClient(app) as client:
        yield client
    app.state.limiter.reset()
