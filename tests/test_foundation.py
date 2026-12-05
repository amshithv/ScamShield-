"""Foundation & API contract tests for SCAMSHIELD AI backend."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_ok() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "SCAMSHIELD AI"
    assert body["rule_engine_active"] is True
    assert "gemini_configured" in body
    assert "gemini_model" in body
    assert "timestamp_utc" in body


def test_analyze_endpoint_accepts_valid_payload() -> None:
    response = client.post(
        "/api/analyze",
        json={
            "mode": "prevent",
            "channel": "sms",
            "message": "Your SBI KYC is suspended. Update now at bit.ly/sbi-kyc.",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["stage"] == "stage_5_connected"
    assert body["risk_label"] == "HIGH_RISK"
    assert body["analysis_mode"] in ("hybrid_ai", "rules_based")
    assert "primary_action" in body
    assert "verification_steps" in body
    assert "reporting_guidance" in body
    assert "limitations" in body
    assert len(body["evidence"]) >= 1


def test_centralised_validation_error_does_not_echo_input() -> None:
    secret_like_short_text = "  a "
    response = client.post(
        "/api/analyze",
        json={
            "mode": "prevent",
            "channel": "sms",
            "message": secret_like_short_text,
        },
    )
    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert isinstance(body["error"]["details"], list)
    assert '"a"' not in response.text


def test_cors_headers_allow_configured_frontend_origin() -> None:
    response = client.options(
        "/api/analyze",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
