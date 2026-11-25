
# Setup script for updating the OpenAI knowledge base.

import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")

# Initialise OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Get existing Vector Store ID
vector_store_id = os.getenv("OPENAI_VECTOR_STORE_ID")

if not vector_store_id:
    raise ValueError("OPENAI_VECTOR_STORE_ID is missing from .env")

# ID of the original CV document
old_file_id = "file-J65dM3V7WWyq2PPaKaHY5F"

# Locate updated Markdown knowledge base
profile_path = project_root / "knowledge-base" / "jack-taylor-profile.md"

if not profile_path.exists():
    raise FileNotFoundError(f"Knowledge base not found: {profile_path}")

# Upload and index the updated document
with open(profile_path, "rb") as profile_file:
    result = client.vector_stores.files.upload_and_poll(
        vector_store_id=vector_store_id,
        file=profile_file
    )

if result.status != "completed":
    raise RuntimeError(f"New file indexing failed: {result.status}")

print("New knowledge base successfully indexed!")
print(f"New File ID: {result.id}")

# Remove the original document from the Vector Store
client.vector_stores.files.delete(
    vector_store_id=vector_store_id,
    file_id=old_file_id
)

print("Original knowledge base removed from Vector Store.")
print("Knowledge base update complete!")
