
import os
import shutil

import pytesseract
from PIL import Image


def _configure_tesseract_cmd() -> None:
    """Configure Tesseract executable path across Linux, macOS, and Windows."""
    tesseract_cmd = os.getenv("TESSERACT_CMD") or shutil.which("tesseract")

    if not tesseract_cmd and os.name == "nt":
        tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

    if tesseract_cmd:
        pytesseract.pytesseract.tesseract_cmd = tesseract_cmd


_configure_tesseract_cmd()


def extract_text(image_path: str) -> str:
    """
    Extract text from an image using Tesseract OCR.
    """

    with Image.open(image_path) as image:
        # Convert image to RGB for OCR
        rgb_image = image.convert("RGB")

    # Extract English text
    extracted_text = pytesseract.image_to_string(
        rgb_image,
        lang="eng"
    )

    return extracted_text.strip()
