
import pytesseract
from PIL import Image

from pathlib import Path

# Tesseract OCR installation path (Windows)
pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def extract_text(image_path: str) -> str:
    """
    Extract text from an image using Tesseract OCR.
    """

    image = Image.open(image_path)

    # Convert image to RGB for OCR
    image = image.convert("RGB")

    # Extract English text
    extracted_text = pytesseract.image_to_string(
        image,
        lang="eng"
    )

    return extracted_text.strip()
