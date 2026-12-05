"""Maintainable rule-based scam detection and evidence extraction engine."""

from dataclasses import dataclass
import re
from typing import Callable, Literal

Severity = Literal["high", "medium", "low"]


@dataclass(frozen=True)
class MatchedIndicator:
    """Evidence-backed indicator matched inside the redacted message."""

    indicator_id: str
    signal_label: str
    manipulation_technique: str
    quote: str
    explanation: str
    severity: Severity
    category_hint: str


@dataclass(frozen=True)
class RuleSpec:
    """Declarative rule definition for deterministic scam triage."""

    indicator_id: str
    signal_label: str
    manipulation_technique: str
    severity: Severity
    category_hint: str
    explanation: str
    patterns: tuple[re.Pattern[str], ...]
    exempt_if: Callable[[str], bool] | None = None


_SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?\n])\s+")

_PROTECTIVE_CREDENTIAL_RE = re.compile(
    r"(?i)\b(?:never|do\s+not|don['’]?t|should\s+not|avoid)\s+"
    r"(?:share|give|send|disclose|reveal|tell|enter|forward)\b.{0,45}"
    r"\b(?:otp|upi\s*pin|mpin|atm\s*pin|pin|cvv|cvc|password|passcode)\b"
)
_BANK_NEVER_ASKS_RE = re.compile(
    r"(?i)\b(?:bank|rbi|npci|sbi|hdfc|icici|axis|company|officials?)\s+"
    r"(?:never|will\s+never|does\s+not|do\s+not)\s+ask\b"
)
_PROTECTIVE_BLOCK_RE = re.compile(
    r"(?i)\bif\s+not\s+done\s+by\s+you\b.{0,65}\b(?:block|report|call\s+1800|official\s+(?:bank\s+)?app)\b"
)
_PROTECTIVE_KYC_RE = re.compile(
    r"(?i)\b(?:never|do\s+not|don['’]?t)\s+(?:update|complete|verify)\s+(?:your\s+)?kyc\s+(?:via|through|using)\s+(?:sms|link|whatsapp|call)\b"
)
_OFFICIAL_REPORT_RE = re.compile(
    r"(?i)\b(?:report\s+(?:at|on|to)\s+(?:cybercrime\.gov\.in|sancharsaathi|chakshu|1930)|call\s+1930\s+immediately)\b"
)


def _is_protective_credential_sentence(sentence: str) -> bool:
    return bool(
        _PROTECTIVE_CREDENTIAL_RE.search(sentence)
        or _BANK_NEVER_ASKS_RE.search(sentence)
    )


def _is_protective_block_sentence(sentence: str) -> bool:
    return bool(_PROTECTIVE_BLOCK_RE.search(sentence))


def _is_protective_kyc_sentence(sentence: str) -> bool:
    return bool(
        _PROTECTIVE_KYC_RE.search(sentence) or _BANK_NEVER_ASKS_RE.search(sentence)
    )


def _is_official_reporting_sentence(sentence: str) -> bool:
    return bool(_OFFICIAL_REPORT_RE.search(sentence))


def is_legitimate_safety_advice(text: str) -> bool:
    """Return True when the text expresses explicit security/anti-scam advice."""
    return bool(
        _PROTECTIVE_CREDENTIAL_RE.search(text)
        or _BANK_NEVER_ASKS_RE.search(text)
        or _PROTECTIVE_BLOCK_RE.search(text)
        or _PROTECTIVE_KYC_RE.search(text)
    )


RULES: tuple[RuleSpec, ...] = (
    # 1. OTP / PIN / CVV / password collection requests
    RuleSpec(
        indicator_id="otp_pin_collection",
        signal_label="OTP / PIN / password collection request",
        manipulation_technique="Credential harvesting under false pretext",
        severity="high",
        category_hint="bank_kyc",
        explanation=(
            "Requests you to share, send, or enter sensitive authentication secrets "
            "(OTP, PIN, CVV, or password). Legitimate institutions never ask for these."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:share|send|tell|give|enter|confirm|submit|provide|verify|forward|type|disclose)\b"
                r".{0,40}\b(?:otp|upi\s*pin|mpin|atm\s*pin|tpin|pin(?!\s*code)|cvv2?|cvc|password|passcode)\b"
            ),
            re.compile(
                r"(?i)\b(?:otp|upi\s*pin|mpin|cvv2?|password|passcode)\b"
                r".{0,35}\b(?:is\s+required|to\s+receive|to\s+verify|to\s+cancel|to\s+unblock|to\s+claim|now)\b"
            ),
        ),
        exempt_if=_is_protective_credential_sentence,
    ),
    # 2. Fake KYC updates
    RuleSpec(
        indicator_id="fake_kyc_update",
        signal_label="Fake KYC / PAN update lure",
        manipulation_technique="Compliance fear & brand impersonation",
        severity="high",
        category_hint="bank_kyc",
        explanation=(
            "Pressures you to update KYC or PAN via a link or callback number. "
            "Scammers use fake KYC expiry notices to steal banking credentials."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:pan/?kyc|e-?kyc|re-?kyc|kyc)\b.{0,55}"
                r"\b(?:pending|expired|incomplete|suspended|blocked|update\s+immediately|click|link|bit\.ly|tinyurl|verify\s+now|apk)\b"
            ),
            re.compile(
                r"(?i)\b(?:click|tap|open|update)\b.{0,40}\b(?:pan/?kyc|e-?kyc|re-?kyc|kyc)\b"
            ),
        ),
        exempt_if=_is_protective_kyc_sentence,
    ),
    # 3. Account-blocking threats
    RuleSpec(
        indicator_id="account_blocking_threat",
        signal_label="Account or service blocking threat",
        manipulation_technique="Fear of service loss & panic",
        severity="medium",
        category_hint="bank_kyc",
        explanation=(
            "Threatens imminent blocking, suspension, or disconnection of a bank account, "
            "SIM, or service to provoke fear and rushed action."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:account|netbanking|yono|debit\s*card|credit\s*card|card|sim|mobile\s*number|upi|wallet|fastag|electricity|power)\b"
                r".{0,55}\b(?:will\s+be\s+|has\s+been\s+|is\s+getting\s+|about\s+to\s+be\s+)?"
                r"(?:blocked|suspended|deactivated|frozen|closed|disconnected|terminated)\b"
            ),
        ),
        exempt_if=_is_protective_block_sentence,
    ),
    # 4. Urgent payment demands
    RuleSpec(
        indicator_id="urgent_payment_demand",
        signal_label="Urgent payment or penalty demand",
        manipulation_technique="Coercive financial urgency",
        severity="medium",
        category_hint="upi_payment",
        explanation=(
            "Demands an immediate money transfer, fee, or penalty under time pressure "
            "to prevent independent verification."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:pay|transfer|send|deposit|clear)\b.{0,50}"
                r"\b(?:rs\.?|inr|₹|fee|dues|fine|penalty|charges?|amount)\b.{0,45}"
                r"\b(?:immediately|urgently|today|right\s+now|now|within\s+\d+\s*(?:min|mins|minute|minutes|hour|hours|hr|hrs)|before\s+\d)\b"
            ),
            re.compile(
                r"(?i)\b(?:immediately|urgently|within\s+\d+\s*(?:min|mins|minute|minutes|hour|hours|hr|hrs))\b"
                r".{0,35}\b(?:pay|transfer|deposit)\b"
            ),
        ),
        exempt_if=_is_official_reporting_sentence,
    ),
    # 5. Pay-to-receive-refund scams
    RuleSpec(
        indicator_id="pay_to_receive_refund",
        signal_label="Pay-to-receive / UPI PIN refund trap",
        manipulation_technique="Reversed payment deception & reward lure",
        severity="high",
        category_hint="upi_payment",
        explanation=(
            "Claims you must approve a collect request, scan a QR code, or enter your UPI PIN "
            "to receive a refund or prize. On UPI, PIN/QR approval only sends money out."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:refund|cashback|prize|reward|money|amount)\b.{0,75}"
                r"\b(?:collect\s+request|scan\s+(?:the\s+)?qr|enter\s+(?:your\s+)?(?:upi\s*)?pin|pay\s+to\s+receive|tap\s+pay)\b"
            ),
            re.compile(
                r"(?i)\b(?:collect\s+request|(?:upi\s*)?pin|scan\s+(?:the\s+)?qr)\b.{0,45}"
                r"\b(?:to\s+(?:receive|get|claim|credit)\s+(?:your\s+)?(?:refund|money|cashback|prize|amount))\b"
            ),
        ),
    ),
    # 6. Courier release fees
    RuleSpec(
        indicator_id="courier_release_fee",
        signal_label="Courier / parcel release fee lure",
        manipulation_technique="Low-cost compliance trap (micro-fee lure)",
        severity="high",
        category_hint="courier_parcel",
        explanation=(
            "Uses an undelivered parcel or customs hold notice to push a small re-delivery fee "
            "or link click. Small fee pages are used to capture card/UPI credentials."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:parcel|package|courier|consignment|shipment|indiapost|india\s+post|fedex|dhl|bluedart|delhivery)\b"
                r".{0,90}\b(?:re-?delivery\s+fee|customs\s+(?:fee|duty|clearance)|release\s+fee|pay\s+(?:rs\.?|inr|₹)?\s*\d+|incomplete\s+address.{0,40}(?:pay|http|click|link|\.in|\.com))\b"
            ),
        ),
    ),
    # 7. Fake job registration payments
    RuleSpec(
        indicator_id="fake_job_payment",
        signal_label="Fake job registration / deposit fee",
        manipulation_technique="Easy-income lure & false 'refundable' reassurance",
        severity="high",
        category_hint="fake_job",
        explanation=(
            "Offers quick or high-paying job/task income while demanding an upfront "
            "'refundable' registration, ID, or security fee."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:job|work\s*from\s*home|part[- ]time|data\s*entry|resume\s+is\s+shortlisted|shortlisted|hiring|recruitment|task\s+(?:work|job))\b"
                r".{0,110}\b(?:registration\s+fee|security\s+(?:&?\s*id\s+)?(?:fee|deposit)|training\s+fee|joining\s+fee|refundable\s+(?:fee|security|deposit)|pay\s+(?:rs\.?|inr|₹)?\s*\d+)\b"
            ),
            re.compile(
                r"(?i)\b(?:registration\s+fee|refundable\s+security|joining\s+fee)\b.{0,65}\b(?:job|shortlisted|start\s+today|work)\b"
            ),
        ),
    ),
    # 8. Guaranteed investment returns
    RuleSpec(
        indicator_id="guaranteed_investment_returns",
        signal_label="Guaranteed / unrealistic investment return",
        manipulation_technique="Greed / FOMO & false certainty",
        severity="high",
        category_hint="investment",
        explanation=(
            "Promises guaranteed, risk-free, or unusually high returns—typical of illicit "
            "WhatsApp/Telegram trading and fake investment schemes."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:guaranteed|assured|fixed|risk[- ]?free|100%\s+safe)\b.{0,45}"
                r"\b(?:return|returns|profit|income|gain|dividend)\b"
            ),
            re.compile(
                r"(?i)\b(?:double\s+your\s+money|vip\s+(?:trading|stock|crypto|ipo)\s+group|\d{2,3}%\s+(?:daily|weekly|monthly)\s+(?:profit|return))\b"
            ),
        ),
    ),
    # 9. Authority impersonation
    RuleSpec(
        indicator_id="authority_impersonation",
        signal_label="Law-enforcement or regulator impersonation",
        manipulation_technique="Authority intimidation & fear of arrest",
        severity="high",
        category_hint="authority_impersonation",
        explanation=(
            "Claims to represent police, CBI, ED, TRAI, Customs, or RBI with threats of arrest "
            "or legal seizure. Indian authorities do not conduct 'digital arrests' or demand transfers."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:calling\s+from|officer\s+from|notice\s+from|cyber\s+cell|crime\s+branch|cbi|enforcement\s+directorate|\bed\b|trai|narcotics|customs|income\s+tax|supreme\s+court|rbi\s+officer)\b"
                r".{0,80}\b(?:digital\s+arrest|arrest\s+warrant|warrant|fir\b|money\s+laundering|seized|legal\s+action|disconnection|safe\s+account|verify\s+your)\b"
            ),
            re.compile(r"(?i)\bdigital\s+arrest\b"),
        ),
        exempt_if=_is_official_reporting_sentence,
    ),
    # 10. Remote-access application requests
    RuleSpec(
        indicator_id="remote_access_request",
        signal_label="Remote-access app or APK install request",
        manipulation_technique="Technical trust abuse & device takeover",
        severity="high",
        category_hint="bank_kyc",
        explanation=(
            "Asks you to install a screen-sharing/remote-control tool (like AnyDesk or TeamViewer) "
            "or download an APK file, which gives attackers control over your device and OTPs."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:install|download|open|use|share\s+(?:the\s+)?code(?:\s+from)?)\b"
                r".{0,45}\b(?:anydesk|teamviewer|quicksupport|rustdesk|ammyy|screen\s*share|\.apk\b|apk\s+file)\b"
            ),
            re.compile(r"(?i)\b(?:anydesk|teamviewer|quicksupport|rustdesk)\b"),
        ),
    ),
    # 11. Artificial urgency
    RuleSpec(
        indicator_id="artificial_urgency",
        signal_label="Artificial urgency or countdown pressure",
        manipulation_technique="Artificial deadline pressure to bypass verification",
        severity="medium",
        category_hint="general_suspicious",
        explanation=(
            "Creates intense deadline pressure (such as 'tonight', 'within hours', or 'immediately') to stop you "
            "from checking with family or official channels."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:within\s+\d+\s*(?:min|mins|minute|minutes|hour|hours|hr|hrs)|"
                r"(?:today|tonight)\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?|"
                r"tonight\b|last\s+warning|final\s+notice|urgent\s+action\s+required|"
                r"(?:act|pay|update|verify)\s+immediately|before\s+midnight|expires?\s+today|within\s+24\s+hours)\b"
            ),
        ),
        exempt_if=_is_official_reporting_sentence,
    ),
    # 12. Secrecy and isolation instructions
    RuleSpec(
        indicator_id="secrecy_isolation",
        signal_label="Secrecy or isolation instruction",
        manipulation_technique="Social isolation to block family/bank intervention",
        severity="high",
        category_hint="authority_impersonation",
        explanation=(
            "Instructs you not to tell family, friends, or your bank, or to stay on the call. "
            "Isolation is used to prevent anyone from warning you."
        ),
        patterns=(
            re.compile(
                r"(?i)\b(?:do\s+not\s+tell\s+(?:anyone|family|friends|bank|police)|"
                r"don['’]?t\s+tell\s+(?:anyone|family|friends|bank|police)|"
                r"keep\s+(?:this\s+)?(?:secret|confidential)|"
                r"do\s+not\s+disconnect\s+(?:the\s+)?call|"
                r"stay\s+on\s+(?:the\s+)?(?:call|video)|"
                r"do\s+not\s+discuss\s+with\s+(?:anyone|bank|family))\b"
            ),
        ),
    ),
)

_SHORTENER_OR_SUSPICIOUS_URL_RE = re.compile(
    r"(?i)\b(?:https?://)?(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|cutt\.ly|shorturl\.at)/[^\s,;]+"
)
_LOOKALIKE_URL_RE = re.compile(
    r"(?i)\b(?:https?://)?[a-z0-9-]*(?:sbi|hdfc|icici|axis|kyc|indiapost|fedex|courier|track|refund|rbi|npci)[a-z0-9-]*"
    r"(?:update|verify|kyc|pay|track|claim|support|login)[a-z0-9-]*\.[a-z]{2,}(?:/[^\s,;]*)?"
)


def _split_sentences(text: str) -> list[str]:
    parts = [part.strip() for part in _SENTENCE_SPLIT_RE.split(text) if part.strip()]
    return parts or [text.strip()]


def evaluate_rules(redacted_text: str) -> list[MatchedIndicator]:
    """Run deterministic rules against redacted text and return verified quotes."""
    sentences = _split_sentences(redacted_text)
    matched: list[MatchedIndicator] = []
    seen_ids: set[str] = set()

    for rule in RULES:
        found_quote: str | None = None
        for sentence in sentences:
            if rule.exempt_if and rule.exempt_if(sentence):
                continue
            for pattern in rule.patterns:
                m = pattern.search(sentence)
                if m:
                    candidate = m.group(0).strip()
                    if candidate and candidate in redacted_text:
                        found_quote = candidate
                        break
            if found_quote:
                break

        # Cross-sentence fallback only when the entire message isn't protective advice
        if not found_quote and not (rule.exempt_if and rule.exempt_if(redacted_text)):
            for pattern in rule.patterns:
                m = pattern.search(redacted_text)
                if m:
                    candidate = m.group(0).strip()
                    if candidate and candidate in redacted_text:
                        found_quote = candidate
                        break

        if found_quote and rule.indicator_id not in seen_ids:
            seen_ids.add(rule.indicator_id)
            matched.append(
                MatchedIndicator(
                    indicator_id=rule.indicator_id,
                    signal_label=rule.signal_label,
                    manipulation_technique=rule.manipulation_technique,
                    quote=found_quote,
                    explanation=rule.explanation,
                    severity=rule.severity,
                    category_hint=rule.category_hint,
                )
            )

    # Technical URL signals (shorteners & lookalike domains) — exact substring preserved
    for url_pattern, ind_id, label, technique, expl in (
        (
            _SHORTENER_OR_SUSPICIOUS_URL_RE,
            "shortened_url",
            "Shortened URL hiding destination",
            "Link obfuscation",
            "Uses a link shortener that hides the real website domain from you before you tap.",
        ),
        (
            _LOOKALIKE_URL_RE,
            "lookalike_domain",
            "Lookalike verification or payment domain",
            "Domain spoofing",
            "Mimics a trusted brand or service name rather than using the organization's official domain.",
        ),
    ):
        if ind_id in seen_ids:
            continue
        m = url_pattern.search(redacted_text)
        if m:
            quote = m.group(0).strip()
            if quote and quote in redacted_text:
                seen_ids.add(ind_id)
                matched.append(
                    MatchedIndicator(
                        indicator_id=ind_id,
                        signal_label=label,
                        manipulation_technique=technique,
                        quote=quote,
                        explanation=expl,
                        severity="high",
                        category_hint="general_suspicious",
                    )
                )

    return matched
