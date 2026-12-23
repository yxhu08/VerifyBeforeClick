# VerifyBeforeClick

**VerifyBeforeClick** is an India-focused online scam detection and digital safety web application designed to help users evaluate suspicious websites, messages, and screenshots before interacting with them.

> *"In a world where opportunities are just one click away, knowing which click to trust could make all the difference."*

---

## 1. Problem Statement

Everyday internet users in India—especially students, job seekers, families, and small business owners—are frequently targeted by online scams delivered through WhatsApp, Telegram, SMS, email, and social media ads. Common threats include:

- Phishing and lookalike banking/KYC verification links
- Fake internship and work-from-home offers demanding upfront registration fees
- UPI refund/collect traps and fraudulent payment screenshots
- Fake courier redelivery alerts and counterfeit e-commerce storefronts

Many users lack a quick, accessible way to inspect an unfamiliar link, forwarded message, or screenshot in plain language before clicking or transferring money.

---

## 2. Solution Overview

VerifyBeforeClick provides a focused, single-console verification interface backed by a FastAPI service. Users can submit a **URL**, **suspicious message text**, or **screenshot image**, inspect detection signals and extracted text, and review clear next-step safety guidance before taking action.

---

## 3. Key Features

### Website / URL Scanning (VirusTotal API)
- Validates URL formatting on the client and submits the normalized URL to the FastAPI backend (`POST /api/scan/url`).
- Submits the URL to VirusTotal v3 and polls the backend result endpoint (`GET /api/scan/result/{analysis_id}`) until the analysis completes.
- Maps VirusTotal engine statistics (`malicious`, `suspicious`, `harmless`, `undetected`) and flagged engine verdicts into a clear risk summary (`High Risk Detected`, `Caution Advised`, or `Low Risk Indicators`).

### Suspicious Message Detection
- Sends pasted SMS, WhatsApp, Telegram, or email text to `POST /api/scan/message`.
- Uses explainable, rule-based pattern matching (`backend/message_scanner.py`) across scam categories—credential requests, upfront payment requests, artificial urgency, suspicious job/reward opportunities, and embedded links—to compute a `0–100` risk score, matched reasons, and actionable recommendations.

### Screenshot / Image OCR & Text Analysis
- Accepts JPEG, PNG, and WEBP images (up to 5 MB) via `multipart/form-data` (`POST /api/scan/image`).
- Extracts English text on the backend using Pillow and Tesseract OCR (`backend/ocr_engine.py`).
- Displays the recognized OCR text directly in the UI and, when readable text is found, automatically submits it to `POST /api/scan/message` for scam-pattern assessment. If no readable text is detected, the UI reports that clearly without fabricating a risk score.

*(Note: The repository also contains additional backend endpoints in `backend/main.py` for Supabase-backed scan history, flagged domains, community reports, and scam signatures, as well as extra frontend sections under `src/components/`. The active homepage in `src/App.tsx` focuses specifically on the three live verification tools above.)*

---

## 4. Technology Stack

### Frontend
- **React** (`^19.1.0`) & **React DOM** (`^19.1.0`)
- **TypeScript** (`~5.8.3`)
- **Vite** (`^6.3.5`, with `@vitejs/plugin-react` and `@rollup/wasm-node`)
- **Tailwind CSS** (`^4.1.7` via `@tailwindcss/vite`)
- **Lucide React** (`^0.511.0`) for UI icons

### Backend
- **FastAPI** & **Uvicorn** (REST API server)
- **HTTPX** (VirusTotal API v3 requests)
- **Pydantic** (request validation)
- **Python-Dotenv** (environment variable loading)
- **Supabase** Python client (`supabase`)
- **Python-Multipart**, **Pillow**, & **Pytesseract** (image upload handling and Tesseract OCR)

---

## 5. Project Folder Structure

```text
VerifyBeforeClick/
├── backend/
│   ├── main.py                  # FastAPI app, CORS config, and API routes
│   ├── virustotal_service.py    # VirusTotal v3 URL submission & analysis lookup
│   ├── message_scanner.py       # Rule-based scam pattern & risk scoring engine
│   ├── ocr_engine.py            # Pillow + Tesseract OCR text extraction
│   ├── risk_engine.py           # VirusTotal stats classification helper
│   ├── supabase_client.py       # Supabase client initialization
│   ├── requirements.txt         # Python dependencies
│   └── .env                     # Local environment variables (gitignored)
├── src/
│   ├── components/
│   │   ├── Navbar.tsx           # Floating navigation bar & mobile drawer
│   │   ├── HeroSection.tsx      # 3-tab URL, Message, and Image checker UI
│   │   ├── HeroVisual.tsx       # Abstract holographic security core visual
│   │   ├── BrandLogo.tsx        # VerifyBeforeClick emblem & wordmark
│   │   └── ...                  # Additional informational UI components
│   ├── data/
│   │   └── platformData.ts      # Taglines, sample prompts, and static safety data
│   ├── types/
│   │   └── checker.ts           # Shared TypeScript interfaces
│   ├── utils/
│   │   └── demoAnalyzer.ts      # Client-side URL format validation (and legacy demo helpers)
│   ├── App.tsx                  # Main homepage composition (Navbar + HeroSection)
│   ├── main.tsx                 # React entry point
│   └── index.css                # Tailwind CSS & custom glassmorphism/grid styles
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

---

## 6. How the Application Works

1. **User Input & Validation**: On the React frontend (`http://localhost:5173`), the user selects **Website / URL**, **Suspicious Message**, or **Screenshot / Image** and submits input. Client-side checks validate URL formatting, minimum message length, and image type/size (`<= 5 MB`).
2. **Website / URL Flow**:
   - Frontend calls `POST http://127.0.0.1:8000/api/scan/url` with `{ "url": "..." }`.
   - FastAPI submits the URL to VirusTotal and returns an `analysis_id`.
   - Frontend polls `GET http://127.0.0.1:8000/api/scan/result/{analysis_id}` every 2 seconds (up to 20 attempts) until `status` is `"completed"`, then displays the detection counts and flagged engines.
3. **Suspicious Message Flow**:
   - Frontend calls `POST http://127.0.0.1:8000/api/scan/message` with `{ "message": "..." }`.
   - FastAPI evaluates the text against regex scam rules and returns `risk_level`, `risk_score`, `detected_categories`, `reasons`, and `recommendations`.
4. **Screenshot / Image Flow**:
   - Frontend uploads the image via `FormData` (`file`) to `POST http://127.0.0.1:8000/api/scan/image`.
   - FastAPI validates the image with Pillow and runs Tesseract OCR (`eng`).
   - If `extracted_text` is non-empty, the frontend renders the extracted text and sends it to `POST /api/scan/message` for risk analysis. If no text is found, no risk score is fabricated.

---

## 7. Installation & Local Setup (Windows)

### Prerequisites
- **Node.js** (v18+ recommended; includes `npm`)
- **Python** (3.10+ recommended)
- **Tesseract OCR for Windows** installed at the path configured in `backend/ocr_engine.py`:
  ```text
  C:\Program Files\Tesseract-OCR\tesseract.exe
  ```
- A **VirusTotal API key** and a **Supabase project** (`URL` and `service_role` key, required by `backend/supabase_client.py` when the FastAPI app starts).

### 1. Clone the Repository
```powershell
git clone https://github.com/yxhu08/VerifyBeforeClick.git
cd VerifyBeforeClick
```

### 2. Install Frontend Dependencies
```powershell
npm install
```

### 3. Set Up Python Virtual Environment & Backend Dependencies
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

---

## 8. Environment Variable Setup

Create a file named `.env` inside the `backend/` folder (`backend/.env`) with your own credentials. **Never commit `backend/.env` or expose real API keys publicly.**

```env
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here
SUPABASE_URL=your_supabase_project_url_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

- `VIRUSTOTAL_API_KEY`: Used by `backend/virustotal_service.py` to authenticate requests to the VirusTotal v3 API.
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`: Loaded at startup by `backend/supabase_client.py`.

---

## 9. Running the Frontend and Backend Separately

Open two separate PowerShell terminals from the project root:

### Terminal 1 — Start the FastAPI Backend
```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
The backend API will be available at `http://127.0.0.1:8000` (interactive Swagger docs at `http://127.0.0.1:8000/docs`).

### Terminal 2 — Start the React + Vite Frontend
```powershell
npm run dev
```
Open **http://localhost:5173/** in your browser.

To create a production build of the frontend:
```powershell
npm run build
```

---

## 10. Current Limitations

- **URL Scanning Dependency**: Website scan results depend entirely on VirusTotal's external analysis queue and engine coverage. Newly created phishing domains may return zero detections or take several seconds while queued.
- **OCR-Based Image Checking**: The Screenshot / Image Checker extracts visible English text with Tesseract OCR and passes that text to the message scanner. It does **not** perform independent visual fraud detection (such as logo tampering detection, QR code decoding, or UI spoofing forensics).
- **Rule-Based Message Analysis**: Suspicious message detection relies on the keyword and regex rules implemented in `backend/message_scanner.py`. Scam messages phrased without matching patterns, or written in regional/non-English scripts, may not be flagged.
- **Local Development Configuration**: The frontend currently points to `http://127.0.0.1:8000` for local development.

---

## 11. Future Improvements

- QR code decoding and URL extraction directly from uploaded payment screenshots
- Multilingual scam detection supporting Hindi and major Indian regional languages
- Integration of community-reported scam domains and scan history views into the frontend UI
- Configurable API base URLs via frontend environment variables for cloud deployment
- Automated unit and integration tests for both FastAPI endpoints and React components

---

## 12. Author & Repository

- **Author**: Yashvi Bansal (`yxhu08`)
- **GitHub Repository**: [https://github.com/yxhu08/VerifyBeforeClick](https://github.com/yxhu08/VerifyBeforeClick)
