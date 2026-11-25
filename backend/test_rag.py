# Test script for evaluating the RAG system
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")

# Initialise OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

VECTOR_STORE_ID = os.getenv("OPENAI_VECTOR_STORE_ID")
MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")

# Ask a question using RAG
def ask_jack(question):

    response = client.responses.create(
        model=MODEL,

        instructions="""
        You are Jack Taylor's AI career assistant.

        Answer questions using information retrieved from
        Jack's professional CV.

        Be professional, conversational and accurate.

        Never invent experience, skills or achievements.

        If the information is not available in the CV,
        clearly say that you cannot confirm it.

        Do not expose personal contact information.
        """,

        input=question,

        tools=[
            {
                "type": "file_search",
                "vector_store_ids": [VECTOR_STORE_ID]
            }
        ]
    )

    return response.output_text


# First test question
if __name__ == "__main__":

    question = "What was Jack's biggest automation achievement?"

    answer = ask_jack(question)

    print("\nQuestion:")
    print(question)

    print("\nChatbot response:")
    print(answer)
