
# Automatically sync all Markdown files in knowledge-base
# with the existing OpenAI Vector Store.

import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")

# Initialise OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

vector_store_id = os.getenv("OPENAI_VECTOR_STORE_ID")

if not vector_store_id:
    raise ValueError("OPENAI_VECTOR_STORE_ID is missing from .env")

# Locate all Markdown files
knowledge_base_dir = project_root / "knowledge-base"
markdown_files = sorted(knowledge_base_dir.glob("*.md"))

if not markdown_files:
    raise FileNotFoundError("No Markdown files found in knowledge-base")

# Remember existing Vector Store files and their names
existing_files = client.vector_stores.files.list(
    vector_store_id=vector_store_id,
    limit=100
)

existing_by_name = {}

for item in existing_files.data:
    try:
        file_details = client.files.retrieve(item.id)
        existing_by_name[file_details.filename] = item.id
    except Exception:
        print(f"Could not identify existing file: {item.id}")

uploaded_names = set()

# Upload all current Markdown files
for path in markdown_files:
    print(f"Uploading: {path.name}")

    with open(path, "rb") as file:
        result = client.vector_stores.files.upload_and_poll(
            vector_store_id=vector_store_id,
            file=file
        )

    if result.status != "completed":
        raise RuntimeError(
            f"Indexing failed for {path.name}: {result.status}"
        )

    uploaded_names.add(path.name)
    print(f"Successfully indexed: {path.name}")

# Remove previous versions only after all uploads succeed
for filename, file_id in existing_by_name.items():
    if filename in uploaded_names:
        print(f"Removing previous version: {filename}")

        client.vector_stores.files.delete(
            vector_store_id=vector_store_id,
            file_id=file_id
        )

print("\nKnowledge base update complete!")
print(f"Markdown files indexed: {len(uploaded_names)}")
