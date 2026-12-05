"""Stage 7 QA suite: 15 functional cases, privacy/logging, AI edge cases, and security checks."""

import json
import logging
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app, create_app
from app.schemas.triage import AnalyzeRequest
from app.services.redaction import redact_sensitive_data
from app.services.triage_engine import run_rule_based_triage

client = TestClient(app)


# ---------------------------------------------------------------------------
# A. FUNCTIONAL TEST CASES (Cases 1–13 backend + Cases 14–15 checked in UI/data)
# ---------------------------------------------------------------------------


def test_case_01_fake_bank_kyc() -> None:
    msg = (
        "Dear Customer, Your SBI NetBanking & YONO account will be BLOCKED today at 6:00 PM "
        "due to pending PAN/KYC update. Click bit.ly/sbi-kyc-verify-now to update immediately."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "bank_kyc"


def test_case_02_upi_pin_refund_scam() -> None:
    msg = (
        "Sir your failed order refund of Rs. 2,499 is approved. Open PhonePe and click the "
        "Collect Request link, then enter your UPI PIN to receive money."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "whatsapp", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "upi_payment"


def test_case_03_fake_courier_fee() -> None:
    msg = (
        "IndiaPost Alert: Your parcel IN884219 could not be delivered. Pay Rs. 25 re-delivery fee "
        "within 12 hours at indiapost-track-update.in/pay else parcel will return."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "courier_parcel"


def test_case_04_fake_job_registration_payment() -> None:
    msg = (
        "Congratulations! Your resume is shortlisted for Part-Time Data Entry work. "
        "Join Telegram HR and pay Rs. 999 refundable security & ID registration fee to start today."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "whatsapp", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "fake_job"


def test_case_05_guaranteed_investment_returns() -> None:
    msg = "Join our VIP stock trading group for guaranteed 20% weekly profit and risk-free returns."
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "whatsapp", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "investment"


def test_case_06_digital_arrest_threat() -> None:
    msg = (
        "CBI cyber cell officer calling: an arrest warrant is issued for money laundering. "
        "You are under digital arrest. Do not tell anyone and stay on the video call."
    )
    res = client.post("/api/analyze", json={"mode": "protect", "channel": "call", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "authority_impersonation"


def test_case_07_fake_bank_suspension_message() -> None:
    msg = (
        "Alert: Your HDFC Bank account has been suspended due to unverified PAN details. "
        "Click bit.ly/hdfc-unblock-now within 2 hours to restore access."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "HIGH_RISK"
    assert body["scam_category"] == "bank_kyc"


def test_case_08_electricity_disconnection_threat() -> None:
    msg = (
        "Dear consumer your electricity power will be disconnected tonight at 9:30 PM "
        "because last month bill was not updated. Pay immediately or call +91-9876543210."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] in ("HIGH_RISK", "SUSPICIOUS")
    assert "9876543210" not in body["redaction_summary"]["redacted_text"]
    assert any(ev["risk_indicator"] == "account_blocking_threat" for ev in body["evidence"])
    # Should detect urgency too
    assert body["risk_label"] == "HIGH_RISK"


def test_case_09_genuine_bank_transaction_notification() -> None:
    msg = (
        "Rs 450.00 debited from A/c XX4821 on 05-12-26 via UPI Ref 634019283712. "
        "Avl Bal: Rs 12,340.50. If not done by you, call 1800-XXXX-XXXX or block via official bank app. -HDFCBK"
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    assert res.json()["risk_label"] == "NO_MAJOR_RED_FLAGS"


def test_case_10_legitimate_bank_statement_notification() -> None:
    msg = (
        "Dear Customer, your monthly e-statement for A/c XX4821 for November 2026 has been "
        "sent to your registered email address. Open using your Customer ID. -ICICIBK"
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    assert res.json()["risk_label"] == "NO_MAJOR_RED_FLAGS"


def test_case_11_ordinary_courier_delivery_message() -> None:
    msg = (
        "Your BlueDart shipment AWB 7029182736 is out for delivery today. "
        "Share delivery code 4812 only with the delivery executive at your doorstep."
    )
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["risk_label"] == "NO_MAJOR_RED_FLAGS"
    # Tracking ID after AWB should NOT be masked as a personal phone number
    assert "7029182736" in body["redaction_summary"]["redacted_text"]


def test_case_12_genuine_otp_safety_warning() -> None:
    msg = "Never share your OTP, UPI PIN, or CVV with anyone. Bank employees never ask for OTP."
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    assert res.json()["risk_label"] == "NO_MAJOR_RED_FLAGS"


def test_case_13_ambiguous_delivery_update() -> None:
    msg = "Your package delivery failed. Update address."
    res = client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": msg})
    assert res.status_code == 200
    assert res.json()["risk_label"] == "INSUFFICIENT_INFORMATION"


# ---------------------------------------------------------------------------
# B. PRIVACY TESTING (Redaction + Zero Raw Message Logging)
# ---------------------------------------------------------------------------


def test_privacy_no_raw_message_in_logs(caplog) -> None:
    canary = "CANARY_SECRET_TEXT_998877"
    with caplog.at_level(logging.DEBUG):
        client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": f"Your OTP is 483921. {canary}"})
        client.post("/api/redact", json={"message": f"PAN ABCDE1234F {canary}"})
        client.post("/api/analyze", json={"mode": "prevent", "channel": "sms", "message": "x"})
    combined_logs = " ".join(record.getMessage() for record in caplog.records)
    assert canary not in combined_logs
    assert "483921" not in combined_logs
    assert "ABCDE1234F" not in combined_logs


def test_privacy_redacts_all_required_types() -> None:
    sample = (
        "OTP is 483921, Aadhaar 4829 1938 2019, PAN ABCDE1234F, "
        "Card 4532 1234 5678 9012, phone +91 9876543210, password is SecretValue123."
    )
    res = redact_sensitive_data(sample)
    for token in ("483921", "4829 1938 2019", "ABCDE1234F", "4532 1234 5678 9012", "9876543210", "SecretValue123"):
        assert token not in res.redacted_text


# ---------------------------------------------------------------------------
# C. AI TESTING (Genuine & Uncertain Hybrid Handling)
# ---------------------------------------------------------------------------


def test_ai_hybrid_handles_genuine_and_uncertain_messages() -> None:
    genuine_payload = {
        "risk_label": "NO_MAJOR_RED_FLAGS",
        "scam_category": "legitimate_notice",
        "psychological_manipulation": "None observed.",
        "summary": "Standard security reminder advising against sharing OTPs.",
        "evidence": [],
        "primary_action": {
            "headline": "Continue keeping your OTP private.",
            "detail": "Never share OTPs or PINs.",
            "urgency": "routine",
        },
        "actions_to_avoid": ["Do not share OTPs."],
        "verification_steps": ["Verify alerts inside your official bank app."],
        "reporting_guidance": "Report suspicious texts on Chakshu.",
        "limitations": "Text analysis cannot guarantee sender authenticity.",
        "analysis_mode": "hybrid_ai",
    }
    mock_client = MagicMock()
    mock_client.__enter__.return_value = mock_client
    mock_client.__exit__.return_value = False
    mock_client.models.generate_content.return_value = SimpleNamespace(text=json.dumps(genuine_payload))

    settings = Settings(gemini_api_key="test-key", gemini_model="gemini-3.8-flash")
    with patch("app.services.gemini_analyzer.genai.Client", return_value=mock_client):
        res = run_rule_based_triage(
            AnalyzeRequest(mode="prevent", channel="sms", message="Never share your OTP with anyone."),
            settings=settings,
        )
    assert res.risk_label == "NO_MAJOR_RED_FLAGS"
    assert res.analysis_mode == "hybrid_ai"


# ---------------------------------------------------------------------------
# E. SECURITY TESTING (CORS, Errors, Malformed JSON, Payload Limits)
# ---------------------------------------------------------------------------


def test_security_cors_blocks_untrusted_origin() -> None:
    res = client.options(
        "/api/analyze",
        headers={
            "Origin": "https://evil-attacker.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert res.headers.get("access-control-allow-origin") != "*"
    assert res.headers.get("access-control-allow-origin") != "https://evil-attacker.example.com"


def test_security_malformed_json_and_404_and_500_reveal_no_internals() -> None:
    malformed = client.post("/api/analyze", content="{broken json", headers={"Content-Type": "application/json"})
    assert malformed.status_code == 422
    assert "Traceback" not in malformed.text

    not_found = client.get("/api/nonexistent-endpoint")
    assert not_found.status_code == 404
    assert not_found.json()["error"]["code"] == "HTTP_404"

    # Simulate unexpected unhandled exception via a fresh app instance
    isolated_app = create_app()

    @isolated_app.get("/api/_boom_test")
    async def boom() -> None:
        raise RuntimeError("Internal DB string secret_path=/etc/shadow")

    iso_client = TestClient(isolated_app, raise_server_exceptions=False)
    err_resp = iso_client.get("/api/_boom_test")
    assert err_resp.status_code == 500
    assert err_resp.json()["error"]["code"] == "INTERNAL_SERVER_ERROR"
    assert "secret_path" not in err_resp.text
    assert "Traceback" not in err_resp.text


def test_security_payload_over_64kb_rejected_with_413() -> None:
    huge_payload = json.dumps({"mode": "prevent", "channel": "sms", "message": "a" * 70000})
    res = client.post("/api/analyze", content=huge_payload, headers={"Content-Type": "application/json"})
    assert res.status_code == 413
    assert res.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_security_no_arbitrary_url_fetching_in_backend() -> None:
    from pathlib import Path

    app_dir = Path(__file__).resolve().parents[1] / "app"
    forbidden_patterns = ("urllib.request", "requests.get", "requests.post", "httpx.get", "aiohttp")
    for py_file in app_dir.rglob("*.py"):
        content = py_file.read_text(encoding="utf-8")
        for pat in forbidden_patterns:
            assert pat not in content, f"Unexpected {pat} found in {py_file}"
