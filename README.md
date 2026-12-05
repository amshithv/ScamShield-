# SCAMSHIELD AI

**Evidence-based scam triage, privacy-first redaction, and guided emergency response for Indian users.**

> **Disclaimer:** SCAMSHIELD AI is an independent educational and triage assistant. It is **not a government service**, bank, or law-enforcement agency, and does not guarantee recovery of lost funds or sender authenticity.

---

## 1. Project Overview

SCAMSHIELD AI helps people pause, verify, and act safely when confronted with suspicious SMS messages, WhatsApp chats, payment demands, or high-pressure scam calls across India. Instead of acting as a generic black-box scam score generator, it pairs deterministic cybersecurity rules with optional Google Gemini structured reasoning, client-side PII redaction, honest uncertainty, and reviewed static emergency workflows.

---

## 2. Real-World Problem

Digital payments (UPI), instant messaging, and remote work have made social-engineering fraud pervasive across India—ranging from fake bank KYC suspension threats and UPI PIN refund traps to courier micro-fee links, advance-fee job scams, and "digital arrest" intimidation calls.

Existing basic scam-checker tools often:
- Give vague verdicts (`"Scam"` / `"Safe"`) or arbitrary confidence percentages without showing *why*.
- Fail to protect sensitive information (OTPs, Aadhaar, PAN, phone numbers, card details) that panicked users paste directly from SMS/chat screenshots.
- Offer little practical guidance to users who have **already** clicked a link, installed a screen-sharing app, or transferred money during the critical Golden Hour.

---

## 3. Proposed Solution

SCAMSHIELD AI bridges prevention and incident response through three connected experiences:

- **PREVENT:** Paste a suspicious SMS or WhatsApp message, preview client-side `[REDACTED]` masking, confirm submission, and receive an 8-section, evidence-backed breakdown with one prioritised safe action.
- **PROTECT:** Guided, reviewed static workflows for people who clicked a link, shared OTP/personal info, installed an unknown `.apk`/remote-access app (e.g., AnyDesk/TeamViewer), or are currently being pressured/threatened.
- **RESPOND:** Prominent Golden Hour emergency response checklist for users who have already made a payment—prioritising bank notification, **1930**, **https://www.cybercrime.gov.in/**, evidence preservation (UTR/RRN, screenshots), and complaint acknowledgement tracking.

---

## 4. Features

- **Dual-Layer Sensitive Data Redaction:** Client-side pre-transmission masking + backend validation pass for OTPs, UPI/ATM PINs, CVVs, card numbers, bank account numbers, Aadhaar, PAN, passwords, and personal phone numbers—while preserving ordinary transaction amounts, postal PINs, and courier AWB numbers.
- **Explicit Confirmation Workflow:** Users inspect the `[REDACTED]` preview and confirm before anything is transmitted; raw unredacted text never leaves the browser.
- **12-Category Deterministic Rule Engine:** Evaluates intent and context (including protective-advice exemptions for messages like *"Never share your OTP with anyone"*) across Indian scam vectors.
- **Hybrid Gemini AI + Rules Analysis:** Uses the current `google-genai` SDK with strict Pydantic structured JSON outputs, prompt-injection delimiters, substring-verified evidence quotes, and deterministic safety overrides—with automatic fallback to **Rules-based analysis** whenever Gemini is unavailable.
- **No Numerical Percentages / Honest Uncertainty:** Classifies strictly into `HIGH RISK`, `SUSPICIOUS`, `NO MAJOR RED FLAGS`, or `INSUFFICIENT INFORMATION`.
- **8-Section Result View + Safe Family Share:** Includes Risk Classification, What Is Happening, Why Was It Flagged (exact phrase, reason, manipulation technique), First Action, What to Avoid, Verify Safely, Official Reporting Links, and a Share Warning card that excludes the submitted message and personal details.
- **6 Static Reviewed Emergency Workflows:** Interactive *"What happened so far?"* triage with a 3-branch follow-up for clicked links and an interactive evidence checklist for completed payments.

---

## 5. Technology Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **AI SDK:** Google Gen AI Python SDK (`google-genai`)
- **Testing:** Pytest, FastAPI `TestClient`, TypeScript (`tsc -b`), Vite build

---

## 6. Architecture

```text
User Input (Browser)
  │
  ▼
[Client-Side Redaction & Preview]  ──► Masks OTP, Aadhaar, PAN, Card, Phone, PIN, Password
  │ (User confirms redacted text; zero localStorage/sessionStorage)
  ▼ HTTPS POST /api/analyze (redacted text ONLY)
[FastAPI Backend (64 KB cap, CORS allowlist, zero body logging)]
  ├─► [1. Server Redaction Validation Pass]
  ├─► [2. Deterministic Rule Engine (12 categories + intent exemptions)]
  ├─► [3. Optional Gemini Structured JSON Analyzer]
  │      ├─ Prompt-injection isolation (<untrusted_message>)
  │      └─ Verifies quotes exist in redacted text; blocks unsafe claims
  └─► [4. Hybrid Safety Merger / Automatic Rules-Based Fallback]
         ├─ Never downgrades deterministic HIGH_RISK / SUSPICIOUS findings
         └─ Attaches verified static Indian reporting channels (1930, cybercrime.gov.in, Chakshu)
```

---

## 7. Folder Structure

```text
Quad_ai/
├── .env.example
├── .gitignore
├── README.md
├── render.yaml                             # Render backend deployment blueprint
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                         # FastAPI app, CORS, 64 KB guard, error handlers
│   │   ├── config.py                       # Pydantic settings (GEMINI_API_KEY, CORS_ORIGINS)
│   │   ├── errors.py                       # Centralised error envelope (no raw input echoed)
│   │   ├── routers/
│   │   │   ├── health.py                   # GET /api/health
│   │   │   └── analyze.py                  # POST /api/redact, POST /api/analyze
│   │   ├── schemas/
│   │   │   └── triage.py                   # Request, Gemini structured output, and response schemas
│   │   └── services/
│   │       ├── redaction.py                # Server-side context-aware PII redaction
│   │       ├── rules.py                    # 12 deterministic rules + protective-advice exemptions
│   │       ├── gemini_analyzer.py          # google-genai structured JSON + safety sanitizer
│   │       └── triage_engine.py            # Hybrid merger, fallback, and static reporting registry
│   └── tests/
│       ├── test_foundation.py
│       ├── test_stage3_privacy_and_rules.py
│       ├── test_stage4_gemini_hybrid.py
│       ├── test_stage5_end_to_end.py
│       └── test_stage7_qa.py
└── frontend/
    ├── package.json
    ├── vercel.json                         # Vercel SPA rewrite & security headers
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx
        ├── api/client.ts                   # Typed fetch wrapper + ApiClientError
        ├── config/env.ts                   # Public VITE_API_BASE_URL config
        ├── data/
        │   ├── emergencyWorkflows.ts       # 6 reviewed static PROTECT/RESPOND workflows
        │   └── previewData.ts              # Illustrative demo inputs & static safety guides
        ├── types/
        │   ├── api.ts
        │   └── triage.ts
        ├── utils/
        │   ├── familyWarning.ts            # Privacy-safe family warning generator
        │   └── sensitiveCheck.ts           # Client-side redaction & URL defanging
        └── components/
            ├── ErrorBanner.tsx
            ├── analyser/                   # MessageAnalyser, SampleMessages
            ├── emergency/                  # EmergencySection ("What happened so far?")
            ├── hero/                       # HeroSection
            ├── layout/                     # Header, Footer
            ├── results/                    # 8-section result components + ShareWarningCard
            └── sections/                   # HowItWorksSection, SafetyResourcesSection, PrivacySection
```

---

## 8. Installation Steps

### Prerequisites
- Python 3.11+ (tested on Python 3.12 via `uv`)
- Node.js 20+ and `npm`

### Clone & Configure Environment

```powershell
Copy-Item .env.example .env
```

Edit `.env` to add your backend `GEMINI_API_KEY` if you want Hybrid AI + Rules mode (leaving `GEMINI_API_KEY` blank runs in `Rules-based analysis` fallback mode automatically).

### Backend Dependencies

```powershell
cd backend
uv venv --python 3.12 .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Frontend Dependencies

```powershell
cd frontend
npm install
```

---

## 9. Frontend Startup

```powershell
cd frontend
npm run dev
```

Opens at `http://localhost:5173`. Production build command:

```powershell
cd frontend
npm run build
```

---

## 10. Backend Startup

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API server listens on `http://127.0.0.1:8000` (interactive OpenAPI docs at `http://127.0.0.1:8000/docs`).

*(If port `8000` is occupied on your machine, start Uvicorn on another port such as `--port 8001` and update `VITE_API_BASE_URL` in `.env` accordingly.)*

---

## 11. Environment Variables

| Variable | Side | Default | Description |
| :--- | :--- | :--- | :--- |
| `APP_ENV` | Backend | `development` | Runtime environment (`development` / `production`) |
| `CORS_ORIGINS` | Backend | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `GEMINI_API_KEY` | Backend | *(empty)* | Google Gemini API key (backend-only; never expose to frontend) |
| `GEMINI_MODEL` | Backend | `gemini-3.8-flash` | Gemini model name for structured JSON triage |
| `GEMINI_TIMEOUT_SECONDS` | Backend | `15.0` | Timeout before falling back to rules-based analysis |
| `VITE_API_BASE_URL` | Frontend | `http://localhost:8000` | Public backend base URL for browser requests |

---

## 12. API Documentation

- **`GET /api/health`**
  Returns `{ status, service, version, environment, gemini_configured, gemini_model, rule_engine_active, timestamp_utc }`.

- **`POST /api/redact`**
  Request: `{ "message": "<text>" }`
  Returns `{ redacted_text, pii_detected_on_backend, entities_masked, notice }`.

- **`POST /api/analyze`**
  Request:
  ```json
  {
    "mode": "prevent",
    "channel": "sms",
    "message": "<client-redacted text, 3..4000 chars>",
    "context": null
  }
  ```
  Response includes: `risk_label` (`HIGH_RISK` | `SUSPICIOUS` | `NO_MAJOR_RED_FLAGS` | `INSUFFICIENT_INFORMATION`), `scam_category`, `scam_category_label`, `summary`, `evidence` (with `quote`, `manipulation_technique`, `explanation`), `primary_action`, `actions_to_avoid`, `verification_steps`, `reporting_guidance`, `limitations`, `analysis_mode` (`hybrid_ai` | `rules_based`), and `redaction_summary`.

- **Error Envelope (`413`, `422`, `404`, `500`):**
  `{ "error": { "code": "...", "message": "...", "details": [...] } }` — raw input values are stripped and never echoed.

---

## 13. Testing Instructions

```powershell
# Run full backend unit, privacy, AI-safety, and security test suite (55 tests)
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Verify frontend TypeScript compilation & Vite production bundle
cd frontend
npm run build
```

---

## 14. Privacy Safeguards

- **Zero Browser Storage:** No `localStorage` or `sessionStorage` usage; submitted messages live only in ephemeral React component state.
- **Pre-Transmission Client Redaction:** Sensitive patterns are masked to `[REDACTED]` in the browser before `POST /api/analyze` is called, and users explicitly confirm the redacted preview.
- **Second Backend Validation Layer:** FastAPI re-runs redaction before rules or Gemini ever inspect the text.
- **Zero Persistence & Zero Raw Logging:** No database stores user messages; validation and error handlers strip raw input values so secrets never appear in server logs.
- **No URL Fetching:** The backend never fetches or visits URLs found inside suspicious messages.

---

## 15. Known Limitations

- **Regex-Based Redaction:** Pattern matching catches formatted Indian identifiers (OTPs with labels, Aadhaar, PAN, cards, phones, PINs, passwords) but may miss unformatted numbers, personal names, or addresses; users are always advised to review the redacted preview.
- **Text-Only Scope:** Cannot verify SMS sender headers, authenticate voice/video calls, or inspect QR code images.
- **No Rate Limiting Built In:** Production deployments with a paid `GEMINI_API_KEY` should place rate limiting in front of `/api/analyze`.
- **No Recovery Guarantee:** Official emergency steps guide rapid reporting during the Golden Hour, but SCAMSHIELD AI cannot promise recovery of lost money.

---

## Deployment Configuration (Vercel + Render)

- **Backend (`render.yaml`):** Deploy `backend/` as a Python web service on Render (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`). Set `GEMINI_API_KEY` and `CORS_ORIGINS` (your Vercel URL) in the Render dashboard.
- **Frontend (`frontend/vercel.json`):** Deploy `frontend/` on Vercel with `VITE_API_BASE_URL` set to your Render backend URL.

---

## Hackathon Demonstration Script

1. **Demo 1 — Fake Bank KYC (with Live Privacy Redaction):**
   Paste `"Your OTP is 483921. Your SBI NetBanking & YONO account will be BLOCKED today at 6:00 PM due to pending PAN/KYC update. Click bit.ly/sbi-kyc-verify-now."` → Show `483921` masked to `[REDACTED]` in Redacted Preview → Confirm & Analyse → Show `HIGH RISK`, evidence cards, manipulation techniques, one primary action, and privacy-safe Family Share Warning.
2. **Demo 2 — UPI PIN Refund Scam:**
   Load *"UPI refund scam"* → Confirm & Analyse → Show `HIGH RISK` (`upi_payment`), reversed-payment deception explanation, and tailored warning never to enter a UPI PIN to receive money.
3. **Demo 3 — Legitimate Bank Notification:**
   Load *"Legitimate bank transaction notification"* → Confirm & Analyse → Show `NO MAJOR RED FLAGS`, honest uncertainty note, and guidance to verify inside the official bank app if unfamiliar.
4. **Demo 4 — Contextual Emergency Response (*"What happened so far?"*):**
   Select Option 2 (*"I clicked the link."*) to show the 3-branch follow-up, then select Option 4 (*"I already made a payment."*) to show the prioritised Golden Hour checklist (`Bank` → `1930` → `https://www.cybercrime.gov.in/` → `UTR/Evidence` → `Acknowledgement`), interactive checklist, and non-government disclosure.
