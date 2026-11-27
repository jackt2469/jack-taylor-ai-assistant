# Offline tests for the FastAPI app in backend/main.py.
import pytest

import backend.main


def test_health(api_client):
    response = api_client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_chat_returns_answer(api_client):
    response = api_client.post("/chat", json={"question": "Who is Jack?"})

    assert response.status_code == 200
    assert response.json() == {"answer": "Mocked answer"}


@pytest.mark.parametrize("payload", [
    {"question": ""},
    {"question": "x" * 1001},
    {},
    {"question": None},
])
def test_chat_rejects_invalid_payload(api_client, payload):
    assert api_client.post("/chat", json=payload).status_code == 422


def test_chat_accepts_max_length_question(api_client):
    assert api_client.post("/chat", json={"question": "x" * 1000}).status_code == 200


def test_chat_hides_internal_errors(api_client, monkeypatch):
    def boom(_question):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr(backend.main, "ask_jack", boom)

    response = api_client.post("/chat", json={"question": "Who is Jack?"})

    assert response.status_code == 500
    assert response.json() == {"detail": "Unable to generate a response."}
    assert "secret internal detail" not in response.text


def test_chat_is_rate_limited(api_client):
    statuses = [
        api_client.post("/chat", json={"question": f"Question {i}"}).status_code
        for i in range(16)
    ]

    assert statuses[:15] == [200] * 15
    assert statuses[15] == 429


@pytest.mark.parametrize("origin", [
    "https://jacktaylor.app",
    "https://www.jacktaylor.app",
    "http://localhost:5173",
])
def test_cors_allows_known_origins(api_client, origin):
    response = api_client.options("/chat", headers={
        "Origin": origin,
        "Access-Control-Request-Method": "POST",
    })

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_cors_rejects_unknown_origin(api_client):
    response = api_client.options("/chat", headers={
        "Origin": "https://evil.example.com",
        "Access-Control-Request-Method": "POST",
    })

    assert "access-control-allow-origin" not in response.headers


def test_app_refuses_to_start_without_credentials(monkeypatch):
    from fastapi.testclient import TestClient

    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    with pytest.raises(RuntimeError, match="OPENAI_API_KEY"):
        with TestClient(backend.main.app):
            pass
