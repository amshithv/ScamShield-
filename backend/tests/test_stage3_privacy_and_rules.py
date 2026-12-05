"""Comprehensive Stage 3 unit tests for redaction, rules, evidence, and false positives."""

import re

from fastapi.testclient import TestClient

from app.main import app
from app.schemas.triage import AnalyzeRequest
from app.services.redaction import redact_sensitive_data
from app.services.rules import evaluate_rules
from app.services.triage_engine import run_rule_based_triage

client = TestClient(app)


# ---------------------------------------------------------------------------
# PART A: SENSITIVE DATA REDACTION TESTS
# ---------------------------------------------------------------------------


def test_redacts_otp_in_prompt_example() -> None:
    raw = "Your OTP is 483921. Your account will be blocked."
    res = redact_sensitive_data(raw)
    assert res.redacted_text == "Your OTP is [REDACTED]. Your account will be blocked."
    assert res.was_modified is True
    assert any(e.entity_type == "OTP" for e in res.entities_masked)


def test_redacts_reverse_otp_and_upi_pin_and_cvv() -> None:
    raw = "483921 is your OTP. My UPI PIN is 4512 and CVV: 918."
    res = redact_sensitive_data(raw)
    assert "483921" not in res.redacted_text
    assert "4512" not in res.redacted_text
    assert "918" not in res.redacted_text
    types = {e.entity_type for e in res.entities_masked}
    assert {"OTP", "UPI_PIN", "CVV"}.issubset(types)


def test_redacts_card_bank_aadhaar_pan_password_and_phone() -> None:
    raw = (
        "Card 4532 1234 5678 9012, Account No: 12345678901234, "
        "Aadhaar 4829 1938 2019, PAN ABCDE1234F, password is MySecret99, "
        "call +91 9876543210."
    )
    res = redact_sensitive_data(raw)
    for secret in (
        "4532 1234 5678 9012",
        "12345678901234",
        "4829 1938 2019",
        "ABCDE1234F",
        "MySecret99",
        "9876543210",
    ):
        assert secret not in res.redacted_text
    types = {e.entity_type for e in res.entities_masked}
    assert {"CARD", "BANK_ACCOUNT", "AADHAAR", "PAN", "PASSWORD", "PHONE"}.issubset(types)


def test_context_aware_redaction_preserves_ordinary_numbers_and_amounts() -> None:
    raw = (
        "Rs 2,499.50 debited via UPI Ref 634019283712 from A/c XX4821 on 05-12-26. "
        "PIN code 560001. Call 1930 or 1800-123-4567 for help."
    )
    res = redact_sensitive_data(raw)
    assert res.redacted_text == raw
    assert res.was_modified is False
    assert res.entities_masked == []


def test_backend_redact_endpoint_and_second_layer_validation() -> None:
    resp = client.post("/api/redact", json={"message": "My PAN is ABCDE1234F and OTP is 123456."})
    assert resp.status_code == 200
    body = resp.json()
    assert "ABCDE1234F" not in body["redacted_text"]
    assert "123456" not in body["redacted_text"]
    assert body["pii_detected_on_backend"] is True


# ---------------------------------------------------------------------------
# PART B & C: RULE-BASED DETECTION & EVIDENCE EXTRACTION (ALL 12 RULES)
# ---------------------------------------------------------------------------


def test_rule_1_otp_pin_collection_and_evidence_grounding() -> None:
    msg = "Share your OTP immediately to avoid deactivation of your card."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "otp_pin_collection" in ids
    for ev in result.evidence:
        assert ev.quote in result.redaction_summary.redacted_text


def test_rule_2_and_3_fake_kyc_and_account_blocking() -> None:
    msg = (
        "Dear Customer, Your SBI NetBanking account will be BLOCKED today at 6:00 PM "
        "due to pending PAN/KYC update. Click bit.ly/sbi-kyc-verify-now to update immediately."
    )
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "fake_kyc_update" in ids
    assert "account_blocking_threat" in ids
    assert "shortened_url" in ids


def test_rule_4_and_11_urgent_payment_and_artificial_urgency() -> None:
    msg = "Electricity notice: Pay Rs. 1,500 dues within 2 hours or power will be disconnected today."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "urgent_payment_demand" in ids
    assert "artificial_urgency" in ids


def test_rule_5_pay_to_receive_refund() -> None:
    msg = "Your refund of Rs. 2,499 is approved. Click the collect request and enter your UPI PIN to receive money."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="whatsapp", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "pay_to_receive_refund" in ids


def test_rule_6_courier_release_fee() -> None:
    msg = "IndiaPost Alert: Your parcel IN884219 is held. Pay Rs. 25 re-delivery fee at indiapost-track-update.in/pay."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "courier_release_fee" in ids


def test_rule_7_fake_job_registration_fee() -> None:
    msg = "Your resume is shortlisted for part-time work. Pay Rs. 999 refundable security fee to start today."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="whatsapp", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "fake_job_payment" in ids


def test_rule_8_guaranteed_investment_returns() -> None:
    msg = "Join our VIP trading group for guaranteed 25% weekly return and risk-free profit."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="whatsapp", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "guaranteed_investment_returns" in ids


def test_rule_9_and_12_authority_impersonation_and_secrecy() -> None:
    msg = (
        "Officer from CBI cyber cell calling: you are under digital arrest for money laundering. "
        "Do not tell anyone and do not disconnect the call."
    )
    result = run_rule_based_triage(AnalyzeRequest(mode="protect", channel="call", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "authority_impersonation" in ids
    assert "secrecy_isolation" in ids


def test_rule_10_remote_access_request() -> None:
    msg = "Please install AnyDesk from Play Store and share the 9-digit code so we can help verify."
    result = run_rule_based_triage(AnalyzeRequest(mode="protect", channel="call", message=msg))
    assert result.risk_label == "HIGH_RISK"
    ids = {ev.risk_indicator for ev in result.evidence}
    assert "remote_access_request" in ids


# ---------------------------------------------------------------------------
# PART D: GENUINE MESSAGES, SUSPICIOUS, INSUFFICIENT INFO & FALSE POSITIVES
# ---------------------------------------------------------------------------


def test_genuine_safety_advice_not_flagged_as_scam() -> None:
    msg = "Never share your OTP with anyone."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "NO_MAJOR_RED_FLAGS"
    assert result.evidence == []


def test_genuine_bank_security_warning_not_false_positive() -> None:
    msg = (
        "SBI Alert: Banks never ask for your OTP, UPI PIN, or password. "
        "Never update your KYC via SMS links."
    )
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "NO_MAJOR_RED_FLAGS"
    assert result.evidence == []


def test_genuine_masked_bank_debit_notification_no_false_positive() -> None:
    msg = (
        "Rs 450.00 debited from A/c XX4821 on 05-12-26 via UPI Ref 634019283712. "
        "Avl Bal: Rs 12,340.50. If not done by you, call 1800-XXXX-XXXX or block via official bank app. -HDFCBK"
    )
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "NO_MAJOR_RED_FLAGS"
    assert result.evidence == []


def test_suspicious_single_medium_indicator() -> None:
    msg = "Your OTP is 483921. Your account will be blocked."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "SUSPICIOUS"
    assert "[REDACTED]" in result.redaction_summary.redacted_text
    assert "483921" not in result.redaction_summary.redacted_text
    assert any(ev.risk_indicator == "account_blocking_threat" for ev in result.evidence)


def test_insufficient_information_for_short_ambiguous_input() -> None:
    msg = "Call me back"
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    assert result.risk_label == "INSUFFICIENT_INFORMATION"
    assert result.evidence == []


def test_official_cybercrime_reporting_advice_not_flagged_as_impersonation() -> None:
    msg = "If money was stolen, call 1930 immediately or report on cybercrime.gov.in."
    indicators = evaluate_rules(msg)
    assert indicators == []


def test_no_numerical_scam_confidence_percentages_generated() -> None:
    msg = "Dear customer, click bit.ly/kyc-now or your account will be blocked today."
    result = run_rule_based_triage(AnalyzeRequest(mode="prevent", channel="sms", message=msg))
    serialized = result.model_dump_json()
    # Ensure no percentage confidence score like '92%' appears anywhere in output
    assert not re.search(r"\b\d{1,3}\s*%", serialized)
