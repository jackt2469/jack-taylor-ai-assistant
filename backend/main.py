# Main application file for Jack Taylor AI Career Assistant
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from backend.chatbot import ask_jack

app = FastAPI(title="Jack Taylor AI Career Assistant")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/chat")
def chat(request: ChatRequest):

    try:
        answer = ask_jack(request.question)
        return {"answer": answer}

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate a response."
        ) from error
