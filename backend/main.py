# Main application file for Jack Taylor AI Career Assistant

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from backend.chatbot import ask_jack

app = FastAPI(title="Jack Taylor AI Career Assistant")

# Configure rate limiting
limiter = Limiter(key_func=get_remote_address)

app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://purple-plant-03e46ec10.3.azurestaticapps.net",
        "https://jacktaylor.app",
        "https://www.jacktaylor.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=1000
    )


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/chat")
@limiter.limit("15/minute")
def chat(request: Request, chat_request: ChatRequest):
    try:
        answer = ask_jack(chat_request.question)
        return {"answer": answer}
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate a response."
        ) from error
