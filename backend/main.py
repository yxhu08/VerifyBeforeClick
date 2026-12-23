
import httpx
from pathlib import Path
from typing import Any
import tempfile


from fastapi import UploadFile, File
from PIL import Image, UnidentifiedImageError


from ocr_engine import extract_text

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, AnyHttpUrl, Field



from supabase_client import supabase
from virustotal_service import scan_url, get_analysis
from risk_engine import classify_url_scan
from message_scanner import scan_message


# ==================================================
# 1. ENVIRONMENT CONFIGURATION
# ==================================================

load_dotenv(Path(__file__).with_name(".env"))

app = FastAPI(title="VerifyBeforeClick API")


# ==================================================
# 2. CORS CONFIGURATION
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================================================
# 3. REQUEST MODELS
# ==================================================

class HistoryRequest(BaseModel):
    url: AnyHttpUrl
    risk_level: str = "Not yet assessed"
    detection_details: dict[str, Any] = Field(default_factory=dict)


class URLScanRequest(BaseModel):
    url: AnyHttpUrl
class MessageScanRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        max_length=10000
    )


class FlaggedDomainRequest(BaseModel):
    domain: str = Field(min_length=1, max_length=253)
    risk_level: str = "Suspicious"
    reason: str = Field(min_length=1, max_length=2000)


class CommunityReportRequest(BaseModel):
    report_type: str = Field(min_length=1, max_length=100)
    reported_value: str = Field(min_length=1, max_length=2000)
    description: str = Field(default="", max_length=5000)


class ScamSignatureRequest(BaseModel):
    scam_category: str = Field(min_length=1, max_length=150)
    keywords: list[str] = Field(default_factory=list)
    description: str = Field(default="", max_length=3000)
    language: str = "English"
class MessageScanRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        max_length=10000
    )


# ==================================================
# 4. DATABASE ERROR HANDLER
# ==================================================

def database_error(operation: str, error: Exception):
    print(f"SUPABASE ERROR during {operation}: {repr(error)}")

    raise HTTPException(
        status_code=503,
        detail=f"Database operation failed: {operation}. Check backend terminal."
    )


# ==================================================
# 5. HOME AND DATABASE HEALTH
# ==================================================

@app.get("/")
def home():
    return {
        "message": "VerifyBeforeClick backend is running!"
    }


@app.get("/api/health/database")
def database_health():
    try:
        supabase.table("scan_history").select("id").limit(1).execute()

        return {
            "status": "connected",
            "message": "Supabase database is working!"
        }

    except Exception as error:
        database_error("database health check", error)


# ==================================================
# 6. URL SCAN HISTORY
# ==================================================

@app.post("/api/history/test")
def save_test_history(request: HistoryRequest):

    record = {
        "submitted_url": str(request.url),
        "risk_level": request.risk_level,
        "scan_status": "test",
        "detection_details": request.detection_details
    }

    try:
        result = (
            supabase.table("scan_history")
            .insert(record)
            .execute()
        )

        return {
            "status": "success",
            "message": "Test scan history saved!",
            "saved_record": result.data
        }

    except Exception as error:
        database_error("saving scan history", error)


@app.get("/api/history")
def get_scan_history():
    try:
        result = (
            supabase.table("scan_history")
            .select("*")
            .order("created_at", desc=True)
            .limit(50)
            .execute()
        )

        return {
            "status": "success",
            "total_records": len(result.data),
            "history": result.data
        }

    except Exception as error:
        database_error("retrieving scan history", error)


# ==================================================
# 7. FLAGGED DOMAINS
# ==================================================

@app.post("/api/flagged-domains")
def add_flagged_domain(request: FlaggedDomainRequest):

    record = {
        "domain": request.domain.strip().lower(),
        "risk_level": request.risk_level,
        "reason": request.reason
    }

    try:
        result = (
            supabase.table("flagged_domains")
            .upsert(record, on_conflict="domain")
            .execute()
        )

        return {
            "status": "success",
            "message": "Flagged domain saved!",
            "saved_record": result.data
        }

    except Exception as error:
        database_error("saving flagged domain", error)


@app.get("/api/flagged-domains")
def get_flagged_domains():
    try:
        result = (
            supabase.table("flagged_domains")
            .select("*")
            .order("created_at", desc=True)
            .limit(100)
            .execute()
        )

        return {
            "status": "success",
            "total_records": len(result.data),
            "flagged_domains": result.data
        }

    except Exception as error:
        database_error("retrieving flagged domains", error)


# ==================================================
# 8. COMMUNITY REPORTS
# ==================================================

@app.post("/api/community/reports")
def create_community_report(request: CommunityReportRequest):

    record = {
        "report_type": request.report_type,
        "reported_value": request.reported_value,
        "description": request.description,
        "status": "pending"
    }

    try:
        result = (
            supabase.table("community_reports")
            .insert(record)
            .execute()
        )

        return {
            "status": "success",
            "message": "Community report submitted!",
            "saved_record": result.data
        }

    except Exception as error:
        database_error("saving community report", error)


@app.get("/api/community/reports")
def get_community_reports(
    status: str | None = Query(default=None)
):
    try:
        query = supabase.table("community_reports").select("*")

        if status:
            query = query.eq("status", status)

        result = (
            query.order("created_at", desc=True)
            .limit(100)
            .execute()
        )

        return {
            "status": "success",
            "total_records": len(result.data),
            "reports": result.data
        }

    except Exception as error:
        database_error("retrieving community reports", error)


# ==================================================
# 9. SCAM SIGNATURES
# ==================================================

@app.post("/api/scam-signatures")
def add_scam_signature(request: ScamSignatureRequest):

    record = {
        "scam_category": request.scam_category,
        "keywords": request.keywords,
        "description": request.description,
        "language": request.language
    }

    try:
        result = (
            supabase.table("scam_signatures")
            .insert(record)
            .execute()
        )

        return {
            "status": "success",
            "message": "Scam signature saved!",
            "saved_record": result.data
        }

    except Exception as error:
        database_error("saving scam signature", error)


@app.get("/api/scam-signatures")
def get_scam_signatures(
    language: str | None = Query(default=None)
):
    try:
        query = supabase.table("scam_signatures").select("*")

        if language:
            query = query.eq("language", language)

        result = (
            query.order("created_at", desc=True)
            .limit(100)
            .execute()
        )

        return {
            "status": "success",
            "total_records": len(result.data),
            "signatures": result.data
        }

    except Exception as error:
        database_error("retrieving scam signatures", error)


# ==================================================
# 10. VIRUSTOTAL URL SCANNING
# ==================================================

@app.post("/api/scan/url")
def scan_url_endpoint(request: URLScanRequest):

    try:
        result = scan_url(str(request.url))

        analysis_id = result["data"]["id"]

        return {
            "status": "submitted",
            "message": "URL successfully submitted to VirusTotal.",
            "url": str(request.url),
            "analysis_id": analysis_id
        }

    except httpx.HTTPStatusError as error:
        print("VIRUSTOTAL HTTP ERROR:", error.response.text)

        raise HTTPException(
            status_code=502,
            detail="VirusTotal rejected the scan request. Check backend terminal."
        )

    except httpx.RequestError as error:
        print("VIRUSTOTAL CONNECTION ERROR:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Could not connect to VirusTotal."
        )

    except ValueError as error:
        print("VIRUSTOTAL CONFIGURATION ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="VirusTotal API key is missing or incorrectly configured."
        )

    except Exception as error:
        print("URL SCAN ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="URL scanning failed. Check backend terminal."
        )


# ==================================================
# 11. VIRUSTOTAL ANALYSIS RESULTS
# ==================================================

@app.get("/api/scan/result/{analysis_id}")
def get_url_scan_result(analysis_id: str):

    try:
        result = get_analysis(analysis_id)

        attributes = result.get("data", {}).get("attributes", {})

        return {
            "status": attributes.get("status", "unknown"),
            "stats": attributes.get("stats", {}),
            "results": attributes.get("results", {})
        }

    except httpx.HTTPStatusError as error:
        print("VIRUSTOTAL RESULT HTTP ERROR:", error.response.text)

        raise HTTPException(
            status_code=502,
            detail="Could not retrieve VirusTotal analysis."
        )

    except httpx.RequestError as error:
        print("VIRUSTOTAL CONNECTION ERROR:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Could not connect to VirusTotal."
        )

    except ValueError as error:
        print("VIRUSTOTAL CONFIGURATION ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="VirusTotal API key is missing or incorrectly configured."
        )

    except Exception as error:
        print("SCAN RESULT ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unexpected error retrieving analysis."
        )

@app.post("/api/scan/image")
async def scan_image(file: UploadFile = File(...)):
    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are supported."
        )

    image_data = await file.read()

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty."
        )

    if len(image_data) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 5 MB."
        )

    temp_path: str | None = None
    suffix_map = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    }

    try:
        with tempfile.NamedTemporaryFile(
            suffix=suffix_map.get(file.content_type, ".png"),
            delete=False
        ) as temp_file:
            temp_file.write(image_data)
            temp_path = temp_file.name

        # Validate that the uploaded file is a real, readable image
        try:
            with Image.open(temp_path) as image:
                image.verify()
            with Image.open(temp_path) as image:
                image.load()
        except (UnidentifiedImageError, OSError, SyntaxError, ValueError):
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is not a valid image."
            )

        # Extract text using the existing OCR engine
        extracted_text = extract_text(temp_path)

        return {
            "status": "success",
            "filename": file.filename,
            "extracted_text": extracted_text,
            "message": (
                "Text extracted successfully."
                if extracted_text
                else "No readable text was detected in this image."
            )
        }

    except HTTPException:
        raise

    except Exception as error:
        print("IMAGE OCR ERROR:", repr(error))
        raise HTTPException(
            status_code=500,
            detail="Image text extraction failed. Check backend terminal."
        )

    finally:
        if temp_path:
            Path(temp_path).unlink(missing_ok=True)
        await file.close()
@app.post("/api/scan/message")
def scan_suspicious_message(request: MessageScanRequest):
    try:
        result = scan_message(request.message)

        return {
            "status": "success",
            "message": request.message,
            "risk_assessment": result
        }

    except Exception as error:
        print("MESSAGE SCAN ERROR:", repr(error))
        raise HTTPException(
            status_code=500,
            detail="Message scanning failed."
        )

