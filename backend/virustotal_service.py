
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

API_KEY = os.getenv("VIRUSTOTAL_API_KEY")

BASE_URL = "https://www.virustotal.com/api/v3"


def get_headers():
    if not API_KEY:
        raise ValueError(
            "VirusTotal API key is missing from backend/.env"
        )

    return {
        "x-apikey": API_KEY,
        "accept": "application/json"
    }


def scan_url(url: str):
    response = httpx.post(
        f"{BASE_URL}/urls",
        headers=get_headers(),
        data={"url": url},
        timeout=30
    )

    response.raise_for_status()
    return response.json()


def get_analysis(analysis_id: str):
    response = httpx.get(
        f"{BASE_URL}/analyses/{analysis_id}",
        headers=get_headers(),
        timeout=30
    )

    response.raise_for_status()
    return response.json()
