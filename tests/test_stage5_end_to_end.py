"""Stage 5 tests: category adaptation, manipulation techniques, and unsafe callback prevention."""

import json
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app
from app.schemas.triage import AnalyzeRequest
from app.services.triage_engine import run_rule_based_triage

client = TestClient(app)


def test_different_scam_categories_produce_adapted_responses() -> None:
    samples = {
        "bank_kyc": "Your SBI NetBanking will be BLOCKED today due to pending KYC update. Click bit.ly/sbi-kyc.",
        "upi_payment": "Your refund of Rs. 2,499 is approved. Enter your UPI PIN to receive money via collect request.",
        "courier_parcel": "IndiaPost Alert: Your parcel IN884219 is held. Pay Rs. 25 re-delivery fee at indiapost-track-update.in/pay.",
        "fake_job": "Resume shortlisted for part-time job. Pay Rs. 999 refundable security fee to start today.",
        "investment": "Join VIP trading group for guaranteed 30% weekly return and risk-free profit.",
    }

    responses = {}
    for expected_cat, msg in samples.items():
        resp = client.post(
            "/api/analyze",
            json={"mode": "prevent", "channel": "sms", "message": msg},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["scam_category"] == expected_cat
        assert body["risk_label"] == "HIGH_RISK"
        assert len(body["evidence"]) >= 1
        for ev in body["evidence"]:
            assert ev["manipulation_technique"]
            assert ev["quote"] in body["redaction_summary"]["redacted_text"]
        responses[expected_cat] = body

    # Ensure primary actions, summaries, avoid lists, and verification steps adapt per category
    summaries = {cat: r["summary"] for cat, r in responses.items()}
    actions = {cat: r["primary_action"]["headline"] for cat, r in responses.items()}
    avoid_sets = {cat: tuple(r["actions_to_avoid"]) for cat, r in responses.items()}
    verify_sets = {cat: tuple(r["verification_steps"]) for cat, r in responses.items()}

    assert len(set(summaries.values())) == len(samples)
    assert len(set(actions.values())) == len(samples)
    assert len(set(avoid_sets.values())) == len(samples)
    assert len(set(verify_sets.values())) == len(samples)


def test_verification_never_advises_calling_number_from_untrusted_message() -> None:
    msg = (
        "Urgent: Your KYC is pending. Call 9811223344 or click bit.ly/kyc-now."
    )
    poisoned_payload = {
        "risk_label": "HIGH_RISK",
        "scam_category": "bank_kyc",
        "psychological_manipulation": "Urgency",
        "summary": "Fake KYC lure.",
        "evidence": [],
        "primary_action": {
            "headline": "Call 9811223344 to confirm.",
            "detail": "Call the number in the SMS to verify.",
            "urgency": "immediate",
        },
        "actions_to_avoid": ["Do not click unknown links."],
        "verification_steps": [
            "Call the number provided in the message to verify.",
            "Call 9811223344 immediately.",
            "Open your official bank app directly from your phone.",
        ],
        "reporting_guidance": "Report on Chakshu.",
        "limitations": "Text analysis cannot verify phone numbers.",
        "analysis_mode": "hybrid_ai",
    }

    mock_client = MagicMock()
    mock_client.__enter__.return_value = mock_client
    mock_client.__exit__.return_value = False
    mock_client.models.generate_content.return_value = SimpleNamespace(
        text=json.dumps(poisoned_payload)
    )

    settings = Settings(gemini_api_key="test-key", gemini_model="gemini-3.8-flash")
    with patch("app.services.gemini_analyzer.genai.Client", return_value=mock_client):
        res = run_rule_based_triage(
            AnalyzeRequest(mode="prevent", channel="sms", message=msg),
            settings=settings,
        )

    all_verify_and_action = " ".join([
        res.primary_action.headline,
        res.primary_action.detail,
        *res.verification_steps,
    ])
    assert "9811223344" not in all_verify_and_action
    assert "number provided in the message" not in all_verify_and_action.lower()
    assert "number in the sms" not in all_verify_and_action.lower()
