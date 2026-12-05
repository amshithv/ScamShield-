"""Stage 5 hybrid triage orchestration (Redaction + Deterministic Rules + Gemini AI)."""

from datetime import datetime, timezone
import re
from uuid import uuid4

from app.config import Settings, get_settings
from app.schemas.triage import (
    AnalyzeRequest,
    AnalyzeResponse,
    EvidenceItem,
    ExplanationBlock,
    PrimaryAction,
    RedactedEntityItem,
    RedactionSummary,
    ReportingOption,
    RiskCategory,
)
from app.services.gemini_analyzer import analyze_with_gemini
from app.services.redaction import redact_sensitive_data
from app.services.rules import (
    MatchedIndicator,
    evaluate_rules,
    is_legitimate_safety_advice,
)

OFFICIAL_CHANNELS: dict[str, ReportingOption] = {
    "helpline_1930": ReportingOption(
        id="helpline-1930",
        name="National Cyber Crime Helpline",
        channel_type="Helpline",
        contact_value="1930",
        when_to_use="Call immediately if money was debited or transferred via UPI, card, or net banking.",
    ),
    "cybercrime_portal": ReportingOption(
        id="cybercrime-portal",
        name="National Cyber Crime Reporting Portal",
        channel_type="Official Gov Portal",
        contact_value="https://www.cybercrime.gov.in/",
        href="https://www.cybercrime.gov.in/",
        when_to_use="File a formal complaint with transaction reference (UTR), screenshots, and sender details.",
    ),
    "chakshu_portal": ReportingOption(
        id="chakshu-portal",
        name="Sanchar Saathi — Chakshu (DoT)",
        channel_type="Official Gov Portal",
        contact_value="https://sancharsaathi.gov.in/sfc/",
        href="https://sancharsaathi.gov.in/sfc/",
        when_to_use="Report suspected fraud SMS, WhatsApp messages, or impersonation calls.",
    ),
    "bank_fraud_desk": ReportingOption(
        id="bank-fraud-desk",
        name="Your Bank's Official Fraud / Card Block Line",
        channel_type="Bank / Regulator",
        contact_value="Number on back of your debit/credit card or inside official bank app",
        when_to_use="Freeze your UPI ID, debit/credit card, or net banking if credentials or OTPs were shared.",
    ),
}

_CATEGORY_META: dict[str, tuple[str, str]] = {
    "bank_kyc": ("bank_kyc", "Bank & KYC Scam Indicators"),
    "upi_payment": ("upi_payment", "UPI & Payment Scam Indicators"),
    "courier_parcel": ("courier_parcel", "Courier & Parcel Scam Indicators"),
    "fake_job": ("fake_job", "Fake Job & Recruitment Offer Indicators"),
    "investment": ("investment", "Investment Scam Indicators"),
    "authority_impersonation": (
        "authority_impersonation",
        "Authority / Digital Arrest Impersonation Indicators",
    ),
    "general_suspicious": ("general_suspicious", "Suspicious Manipulation Indicators"),
    "legitimate_notice": ("legitimate_notice", "Informational / Safety Notice"),
    "unclear": ("unclear", "Insufficient Context"),
}

_CATEGORY_AVOID_MAP: dict[str, list[str]] = {
    "bank_kyc": [
        "Do not tap shortened or unfamiliar KYC update links inside SMS or WhatsApp messages.",
        "Do not call any mobile number listed in the message—only use your bank's official app or card helpline.",
        "Do not share OTPs, net banking passwords, CVV, or install screen-sharing apps (AnyDesk/TeamViewer).",
    ],
    "upi_payment": [
        "Never enter your UPI PIN, scan a QR code, or tap 'Pay' to claim a refund, cashback, or prize.",
        "Do not approve unrecognized UPI Collect Requests inside PhonePe, GPay, Paytm, or BHIM.",
        "Do not stay on a live phone call while someone instructs you inside your UPI app.",
    ],
    "courier_parcel": [
        "Do not pay a small Rs. 10–50 're-delivery' or 'customs clearance' fee on links received via SMS.",
        "Do not enter debit/credit card numbers, CVVs, or OTPs on lookalike courier tracking pages.",
        "Do not call callback numbers supplied inside unexpected delivery alerts.",
    ],
    "fake_job": [
        "Do not pay any 'refundable' registration, ID card, training, or laptop security deposit to get hired.",
        "Do not join off-platform Telegram or WhatsApp 'prepaid task' groups promising easy daily payouts.",
        "Do not share photos of your Aadhaar, PAN, or bank passbook with unverified recruiters.",
    ],
    "investment": [
        "Do not transfer money to personal bank accounts or UPI IDs provided in WhatsApp/Telegram VIP trading groups.",
        "Do not install unlisted APK trading apps sent as direct download files.",
        "Do not trust screenshots showing guaranteed daily or weekly profits.",
    ],
    "authority_impersonation": [
        "Do not stay isolated on a voice or video call—Indian agencies do not conduct 'digital arrests'.",
        "Do not transfer money to any 'safe' or 'verification' bank account to clear your name.",
        "Do not keep the call secret from family members or your bank.",
    ],
}

_CATEGORY_VERIFY_MAP: dict[str, list[str]] = {
    "bank_kyc": [
        "Open your bank's official mobile app directly from your home screen to check if any KYC notice appears.",
        "If calling your bank, dial only the toll-free number printed on the back of your card or inside the official app.",
        "Visit your home bank branch in person if you are still uncertain about KYC status.",
    ],
    "upi_payment": [
        "Open the original shopping or merchant app directly and inspect 'My Orders' -> 'Refund Status'.",
        "Inside your UPI app, review pending Collect Requests independently and decline any you did not initiate.",
    ],
    "courier_parcel": [
        "Open a new browser tab, manually type the official courier website (such as indiapost.gov.in), and enter your consignment number there.",
        "Contact the seller or merchant directly through the app where you placed the order.",
    ],
    "fake_job": [
        "Search the named company's official website independently and verify openings on its Careers portal.",
        "Confirm whether the recruiter is using an official corporate domain email rather than personal chat handles.",
    ],
    "investment": [
        "Verify whether the advisor, research analyst, or broker is listed on SEBI's official registered intermediary directory (sebi.gov.in).",
        "Use only established, SEBI-registered brokerage apps downloaded from official app stores.",
    ],
    "authority_impersonation": [
        "Disconnect the call and verify any legal or telecom concern by visiting your local police station or official government portal directly.",
        "Check your mobile connections independently on sancharsaathi.gov.in rather than trusting a caller.",
    ],
}

_HIGH_SEVERITY_INDICATORS = {
    "otp_pin_collection",
    "fake_kyc_update",
    "pay_to_receive_refund",
    "courier_release_fee",
    "fake_job_payment",
    "guaranteed_investment_returns",
    "authority_impersonation",
    "remote_access_request",
    "secrecy_isolation",
    "shortened_url",
    "lookalike_domain",
}

_RISK_RANK: dict[RiskCategory, int] = {
    "INSUFFICIENT_INFORMATION": 0,
    "NO_MAJOR_RED_FLAGS": 1,
    "SUSPICIOUS": 2,
    "HIGH_RISK": 3,
}

_RISK_TITLES: dict[RiskCategory, str] = {
    "HIGH_RISK": "High Risk — Strong Scam Indicators Detected",
    "SUSPICIOUS": "Suspicious — Caution Advised Before Acting",
    "INSUFFICIENT_INFORMATION": "Insufficient Information — Unable to Classify Reliably",
    "NO_MAJOR_RED_FLAGS": "No Major Red Flags Detected",
}


_AMBIGUOUS_ACTION_RE = re.compile(
    r"(?i)\b(?:delivery\s+failed|update\s+address|update\s+(?:your\s+)?details|verify\s+(?:your\s+)?account|action\s+required|click\s+here|call\s+back|parcel\s+pending)\b"
)
_LEGIT_TXN_DETAIL_RE = re.compile(
    r"(?i)(?:a/c\s+xx|\bupi\s+ref\b|\bavl\s+bal\b|\be-?statement\b|\bdelivery\s+code\b)"
)


def _classify_risk(
    indicators: list[MatchedIndicator], redacted_text: str
) -> RiskCategory:
    if any(ind.indicator_id in _HIGH_SEVERITY_INDICATORS for ind in indicators):
        return "HIGH_RISK"
    if len(indicators) >= 2:
        return "HIGH_RISK"
    if len(indicators) == 1:
        return "SUSPICIOUS"

    word_count = len(redacted_text.split())
    if is_legitimate_safety_advice(redacted_text):
        return "NO_MAJOR_RED_FLAGS"
    if len(redacted_text) < 25 or word_count < 5:
        return "INSUFFICIENT_INFORMATION"
    if (
        word_count < 14
        and _AMBIGUOUS_ACTION_RE.search(redacted_text)
        and not _LEGIT_TXN_DETAIL_RE.search(redacted_text)
    ):
        return "INSUFFICIENT_INFORMATION"
    return "NO_MAJOR_RED_FLAGS"


def _infer_scam_category(
    indicators: list[MatchedIndicator],
    risk_category: RiskCategory,
    redacted_text: str,
) -> tuple[str, str]:
    if not indicators:
        if risk_category == "INSUFFICIENT_INFORMATION":
            return _CATEGORY_META["unclear"]
        if is_legitimate_safety_advice(redacted_text):
            return ("legitimate_notice", "Security Advisory / Safety Reminder")
        return _CATEGORY_META["legitimate_notice"]

    priority_order = (
        "pay_to_receive_refund",
        "courier_release_fee",
        "fake_job_payment",
        "guaranteed_investment_returns",
        "authority_impersonation",
        "secrecy_isolation",
        "fake_kyc_update",
        "otp_pin_collection",
        "remote_access_request",
        "account_blocking_threat",
        "urgent_payment_demand",
    )
    ind_map = {ind.indicator_id: ind for ind in indicators}
    for rule_id in priority_order:
        if rule_id in ind_map:
            hint = ind_map[rule_id].category_hint
            return _CATEGORY_META.get(hint, _CATEGORY_META["general_suspicious"])

    return _CATEGORY_META["general_suspicious"]


def _dedupe_strings(primary: list[str], extra: list[str], limit: int = 6) -> list[str]:
    seen: set[str] = set()
    merged: list[str] = []
    for item in [*primary, *extra]:
        cleaned = item.strip()
        key = cleaned.lower()
        if cleaned and key not in seen:
            seen.add(key)
            merged.append(cleaned)
        if len(merged) >= limit:
            break
    return merged


def _build_deterministic_guidance(
    risk_category: RiskCategory,
    scam_category: str,
    mode: str,
    indicators: list[MatchedIndicator],
    redacted_text: str,
) -> tuple[
    str,
    PrimaryAction,
    ExplanationBlock,
    list[str],
    list[str],
    list[ReportingOption],
    str,
]:
    if mode == "respond":
        primary_action = PrimaryAction(
            headline="Call 1930 immediately and report the transaction on cybercrime.gov.in.",
            detail=(
                "Reporting financial fraud within the Golden Hour gives cyber cells the best chance "
                "to flag and hold the recipient account. Also contact your bank via its official app or card helpline."
            ),
            urgency="immediate",
        )
    elif risk_category == "HIGH_RISK":
        headline_by_cat = {
            "upi_payment": "Decline any UPI Collect Request and never enter your UPI PIN or scan a QR code to receive money.",
            "courier_parcel": "Do not pay the fee or open the link. Check consignment status only on the official courier website.",
            "fake_job": "Do not pay any registration, ID, or 'refundable' deposit fee and exit the Telegram/WhatsApp task group.",
            "investment": "Do not transfer funds or install unlisted trading apps. Verify any advisor on SEBI's official registry.",
            "authority_impersonation": "Hang up immediately. Indian police, CBI, ED, or TRAI never conduct 'digital arrests' or demand transfers.",
            "bank_kyc": "Do not click links, install apps, or share OTP/PINs. Open your official bank app directly to verify status.",
        }
        primary_action = PrimaryAction(
            headline=headline_by_cat.get(
                scam_category,
                "Pause immediately—do not click links, install apps, pay money, or share OTP/PINs.",
            ),
            detail=(
                "Rule-based detection found strong manipulation or credential-harvesting indicators. "
                "Verify independently through official apps or portals only."
            ),
            urgency="immediate",
        )
    elif risk_category == "SUSPICIOUS":
        primary_action = PrimaryAction(
            headline="Do not act on the message directly. Verify independently through an official app or known number.",
            detail=(
                "A warning signal was detected, though full context is limited. Avoid clicking links or calling numbers inside the text."
            ),
            urgency="caution",
        )
    elif risk_category == "INSUFFICIENT_INFORMATION":
        primary_action = PrimaryAction(
            headline="Include the full message text or context before relying on this check, and avoid clicking unverified links.",
            detail=(
                "The submitted text is too brief to assess reliably. Paste the complete SMS or WhatsApp message (with OTPs/PINs removed)."
            ),
            urgency="caution",
        )
    else:
        if is_legitimate_safety_advice(redacted_text):
            primary_action = PrimaryAction(
                headline="No scam indicators found—this reads like standard security advice reminding you not to share codes.",
                detail="Keep following the core rule: never share OTPs, UPI PINs, CVVs, or passwords with anyone.",
                urgency="routine",
            )
        else:
            primary_action = PrimaryAction(
                headline="No major scam red flags detected, though you should still verify unfamiliar transactions in your official app.",
                detail=(
                    "Rule checks did not detect urgency traps, phishing links, or credential requests, "
                    "but pasted text alone cannot authenticate the sender header."
                ),
                urgency="routine",
            )

    limitations_by_risk = {
        "HIGH_RISK": (
            "Rules-based analysis evaluated text patterns in your redacted message. "
            "Text analysis cannot verify phone numbers or authenticate voice or video calls."
        ),
        "SUSPICIOUS": (
            "Rules-based analysis found a warning indicator without complete context. "
            "No message is guaranteed safe; verify independently."
        ),
        "INSUFFICIENT_INFORMATION": (
            "The text is too short or ambiguous to distinguish safe communication from social engineering."
        ),
        "NO_MAJOR_RED_FLAGS": (
            "Absence of rule triggers does not guarantee a message is safe—text analysis cannot verify sender identity."
        ),
    }
    limitations = limitations_by_risk[risk_category]

    if indicators:
        techniques = _dedupe_strings(
            [ind.manipulation_technique for ind in indicators], [], limit=3
        )
        signal_names = ", ".join(ind.signal_label.lower() for ind in indicators[:3])
        category_summary_intro = {
            "bank_kyc": "This message shows characteristics of a fake Bank or KYC suspension lure",
            "upi_payment": "This message shows characteristics of a UPI payment or refund deception",
            "courier_parcel": "This message shows characteristics of a fake courier delivery fee scam",
            "fake_job": "This message shows characteristics of an advance-fee job or task scam",
            "investment": "This message shows characteristics of a high-return investment lure",
            "authority_impersonation": "This message shows characteristics of an authority impersonation or intimidation scam",
        }.get(scam_category, "This message contains suspicious manipulation patterns")

        explanation = ExplanationBlock(
            summary=f"{category_summary_intro} ({signal_names}).",
            tactic_breakdown=(
                f"Manipulation techniques observed: {', '.join(techniques)}."
            ),
            legitimate_alternative=(
                "If you were genuinely expecting an update from this organization, verify it directly inside their official mobile app."
                if risk_category == "SUSPICIOUS"
                else None
            ),
        )
    elif risk_category == "INSUFFICIENT_INFORMATION":
        explanation = ExplanationBlock(
            summary="No clear scam patterns were matched because the submitted text does not provide enough context.",
            tactic_breakdown="Paste the complete message (excluding any OTPs, PINs, or account numbers) for a clearer check.",
            legitimate_alternative="Short casual texts or incomplete fragments cannot be reliably evaluated.",
        )
    elif is_legitimate_safety_advice(redacted_text):
        explanation = ExplanationBlock(
            summary="This appears to be legitimate safety guidance advising you not to share sensitive codes or credentials.",
            tactic_breakdown="Context evaluation noted protective wording ('never share' / 'if not done by you') rather than a demand for secrets.",
            legitimate_alternative="Official banks and payment apps regularly send security reminders like this.",
        )
    else:
        explanation = ExplanationBlock(
            summary="No common scam manipulation patterns (such as phishing links, urgent payment demands, or OTP requests) were detected.",
            tactic_breakdown="However, if a message references a debit or action you do not recognize, verify directly in your official app.",
            legitimate_alternative="Routine automated bank or service notifications often look similar to this.",
        )

    actions_to_avoid = _CATEGORY_AVOID_MAP.get(
        scam_category,
        [
            "Do not tap links, download APK files, or call phone numbers supplied inside unexpected messages.",
            "Do not share OTPs, UPI PINs, CVVs, passwords, or full Aadhaar/PAN details over chat or phone calls.",
        ],
    )

    verification_steps = _CATEGORY_VERIFY_MAP.get(
        scam_category,
        [
            "Open the organization's official mobile app directly from your home screen or type its official domain manually.",
            "If calling support, use only the helpline printed on the back of your debit/credit card or inside the official app.",
        ],
    )

    if risk_category == "HIGH_RISK" or mode == "respond":
        reporting_options = [
            OFFICIAL_CHANNELS["helpline_1930"],
            OFFICIAL_CHANNELS["cybercrime_portal"],
            OFFICIAL_CHANNELS["chakshu_portal"],
            OFFICIAL_CHANNELS["bank_fraud_desk"],
        ]
        reporting_note = (
            "If you experienced financial loss, call 1930 and file on cybercrime.gov.in immediately. "
            "Otherwise, report suspicious messages on Chakshu (sancharsaathi.gov.in)."
        )
    else:
        reporting_options = [
            OFFICIAL_CHANNELS["chakshu_portal"],
            OFFICIAL_CHANNELS["bank_fraud_desk"],
        ]
        reporting_note = (
            "If you suspect fraud or received unsolicited phishing messages, report them on Chakshu (sancharsaathi.gov.in)."
        )

    return (
        limitations,
        primary_action,
        explanation,
        actions_to_avoid,
        verification_steps,
        reporting_options,
        reporting_note,
    )


def run_rule_based_triage(
    payload: AnalyzeRequest, settings: Settings | None = None
) -> AnalyzeResponse:
    """Run Stage 5 hybrid triage: redaction -> deterministic rules -> optional Gemini AI + safety guardrails."""
    active_settings = settings or get_settings()

    # 1. Second-layer server redaction
    redaction = redact_sensitive_data(payload.message)
    redacted_text = redaction.redacted_text

    # 2. Deterministic rule engine
    indicators = evaluate_rules(redacted_text)
    rule_risk = _classify_risk(indicators, redacted_text)
    rule_scam_category, rule_scam_category_label = _infer_scam_category(
        indicators, rule_risk, redacted_text
    )

    (
        rule_limitations,
        rule_primary_action,
        rule_explanation,
        rule_avoid,
        rule_verify,
        rule_reporting_options,
        rule_reporting_note,
    ) = _build_deterministic_guidance(
        risk_category=rule_risk,
        scam_category=rule_scam_category,
        mode=payload.mode,
        indicators=indicators,
        redacted_text=redacted_text,
    )

    rule_evidence = [
        EvidenceItem(
            id=f"ev-{idx + 1}-{ind.indicator_id}",
            quote=ind.quote,
            risk_indicator=ind.indicator_id,
            signal_label=ind.signal_label,
            manipulation_technique=ind.manipulation_technique,
            explanation=ind.explanation,
            severity=ind.severity,
        )
        for idx, ind in enumerate(indicators)
        if ind.quote in redacted_text
    ]

    redaction_summary = RedactionSummary(
        redacted_text=redacted_text,
        pii_detected_on_backend=redaction.was_modified,
        entities_masked=[
            RedactedEntityItem(
                entity_type=item.entity_type,
                label=item.label,
                count=item.count,
            )
            for item in redaction.entities_masked
        ],
        notice=(
            "Sensitive data is masked before analysis, and a second backend validation check "
            "runs automatically. Automated redaction may not catch everything—review before submitting."
        ),
    )

    # 3. Attempt Gemini structured analysis on redacted text only
    gemini_output, fallback_reason = analyze_with_gemini(
        redacted_text=redacted_text,
        mode=payload.mode,
        channel=payload.channel,
        user_context=payload.context,
        rule_indicators=indicators,
        rule_risk_label=rule_risk,
        settings=active_settings,
    )

    # 4. Fallback to Rules-based analysis whenever Gemini is unavailable
    if gemini_output is None:
        return AnalyzeResponse(
            stage="stage_5_connected",
            analysis_mode="rules_based",
            analysis_mode_label="Rules-based analysis",
            llm_connected=False,
            fallback_reason=fallback_reason,
            request_id=str(uuid4()),
            mode=payload.mode,
            channel=payload.channel,
            risk_label=rule_risk,
            scam_category=rule_scam_category,
            scam_category_label=rule_scam_category_label,
            summary=rule_explanation.summary,
            evidence=rule_evidence,
            primary_action=rule_primary_action,
            actions_to_avoid=rule_avoid,
            verification_steps=rule_verify,
            reporting_guidance=rule_reporting_options,
            reporting_guidance_note=rule_reporting_note,
            limitations=rule_limitations,
            risk_title=_RISK_TITLES[rule_risk],
            psychological_manipulation=(
                rule_explanation.tactic_breakdown if indicators else None
            ),
            redaction_summary=redaction_summary,
            explanation=rule_explanation,
            generated_at_utc=datetime.now(timezone.utc).isoformat(),
        )

    # 5. Hybrid Merge: Deterministic safety warnings can NEVER be downgraded by LLM
    if _RISK_RANK[rule_risk] >= _RISK_RANK["SUSPICIOUS"]:
        final_risk = (
            rule_risk
            if _RISK_RANK[rule_risk] >= _RISK_RANK[gemini_output.risk_label]
            else gemini_output.risk_label
        )
    elif is_legitimate_safety_advice(redacted_text) and not gemini_output.evidence:
        final_risk = "NO_MAJOR_RED_FLAGS"
    else:
        final_risk = gemini_output.risk_label

    llm_cat_key = gemini_output.scam_category.strip().lower()
    if indicators and rule_scam_category != "general_suspicious":
        final_scam_category = rule_scam_category
        final_scam_category_label = rule_scam_category_label
    elif llm_cat_key in _CATEGORY_META:
        final_scam_category, final_scam_category_label = _CATEGORY_META[llm_cat_key]
    else:
        final_scam_category = rule_scam_category
        final_scam_category_label = rule_scam_category_label

    # Merge evidence: deterministic first, then verified non-duplicate LLM quotes
    merged_evidence = list(rule_evidence)
    existing_quotes = {ev.quote.lower() for ev in merged_evidence}
    for idx, gem_ev in enumerate(gemini_output.evidence):
        if gem_ev.quote in redacted_text and gem_ev.quote.lower() not in existing_quotes:
            existing_quotes.add(gem_ev.quote.lower())
            merged_evidence.append(
                EvidenceItem(
                    id=f"ev-ai-{idx + 1}",
                    quote=gem_ev.quote,
                    risk_indicator="ai_contextual_cue",
                    signal_label=gem_ev.signal_label,
                    manipulation_technique=gem_ev.manipulation_technique,
                    explanation=gem_ev.explanation,
                    severity=gem_ev.severity,
                )
            )

    if payload.mode == "respond" or (
        rule_risk == "HIGH_RISK" and gemini_output.primary_action.urgency != "immediate"
    ):
        final_primary_action = rule_primary_action
    else:
        final_primary_action = gemini_output.primary_action

    # Ensure category-tailored safety defaults remain intact alongside AI details
    cat_avoid = _CATEGORY_AVOID_MAP.get(final_scam_category, rule_avoid)
    cat_verify = _CATEGORY_VERIFY_MAP.get(final_scam_category, rule_verify)

    final_avoid = _dedupe_strings(cat_avoid, gemini_output.actions_to_avoid, limit=6)
    final_verify = _dedupe_strings(cat_verify, gemini_output.verification_steps, limit=5)

    final_reporting = (
        [
            OFFICIAL_CHANNELS["helpline_1930"],
            OFFICIAL_CHANNELS["cybercrime_portal"],
            OFFICIAL_CHANNELS["chakshu_portal"],
            OFFICIAL_CHANNELS["bank_fraud_desk"],
        ]
        if final_risk == "HIGH_RISK" or payload.mode == "respond"
        else rule_reporting_options
    )

    return AnalyzeResponse(
        stage="stage_5_connected",
        analysis_mode="hybrid_ai",
        analysis_mode_label="Hybrid AI + Rules",
        llm_connected=True,
        fallback_reason=None,
        request_id=str(uuid4()),
        mode=payload.mode,
        channel=payload.channel,
        risk_label=final_risk,
        scam_category=final_scam_category,
        scam_category_label=final_scam_category_label,
        summary=gemini_output.summary,
        evidence=merged_evidence,
        primary_action=final_primary_action,
        actions_to_avoid=final_avoid,
        verification_steps=final_verify,
        reporting_guidance=final_reporting,
        reporting_guidance_note=gemini_output.reporting_guidance,
        limitations=gemini_output.limitations,
        risk_title=_RISK_TITLES[final_risk],
        psychological_manipulation=gemini_output.psychological_manipulation,
        redaction_summary=redaction_summary,
        explanation=ExplanationBlock(
            summary=gemini_output.summary,
            tactic_breakdown=gemini_output.psychological_manipulation,
            legitimate_alternative=rule_explanation.legitimate_alternative,
        ),
        generated_at_utc=datetime.now(timezone.utc).isoformat(),
    )
