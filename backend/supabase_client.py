
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client

# Load environment variables from backend/.env
load_dotenv(Path(__file__).with_name(".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise ValueError(
        "Supabase URL or secret key is missing from backend/.env"
    )

supabase = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
)
