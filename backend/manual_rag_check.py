# Manual check of the RAG chatbot: asks one question and prints the answer.
# Run from the repo root with: python -m backend.manual_rag_check
from backend.chatbot import ask_jack_detailed


if __name__ == "__main__":

    question = "What was Jack's biggest automation achievement?"

    result = ask_jack_detailed(question)

    print("\nQuestion:")
    print(question)

    print("\nModel:")
    print(result["model"])

    print("\nChatbot response:")
    print(result["answer"])

    print("\nRetrieved sources:")
    for item in result["retrieved"]:
        print(f"- {item['filename']} (score {item['score']})")
