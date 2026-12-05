"""Context-aware sensitive-information redaction engine (server validation layer)."""

from dataclasses import dataclass
import re

REDACTED_TOKEN = "[REDACTED]"


@dataclass(frozen=True)
class RedactedEntityCount:
    """Count of masked occurrences per sensitive data type."""

    entity_type: str
    label: str
    count: int


@dataclass(frozen=True)
class RedactionResult:
    """Output of a redaction pass."""

    redacted_text: str
    entities_masked: list[RedactedEntityCount]
    was_modified: bool


_PASSWORD_RE = re.compile(
    r"(?i)\b((?:password|passcode|pwd)\s*(?:is|:|=)\s*)(?!\[REDACTED\])([^\s,;]{3,32})"
)
_PAN_RE = re.compile(r"\b[A-Za-z]{5}\d{4}[A-Za-z]\b")
_CARD_GROUPED_RE = re.compile(r"\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b")
_CARD_CONTEXT_RE = re.compile(
    r"(?i)\b((?:card|debit\s*card|credit\s*card|visa|mastercard|rupay)\s*(?:no|number|#)?\s*(?:is|:|=|-)?\s*)(\d{13,19})\b"
)
_CARD_UNGROUPED_RE = re.compile(r"(?<!\d)\d{13,19}(?!\d)")

_BANK_ACCOUNT_RE = re.compile(
    r"(?i)\b((?:a/c|acct|acc(?:ount)?(?:\s*(?:no|num|number))?|bank\s*a/c|sb\s*a/c)\s*(?:no\.?|#|:|is|-)?\s*)(\d{9,18})\b"
)

_AADHAAR_GROUPED_RE = re.compile(r"\b[2-9]\d{3}[\s-]\d{4}[\s-]\d{4}\b")
_AADHAAR_CONTEXT_RE = re.compile(
    r"(?i)\b((?:aadhaar|aadhar|uidai)\s*(?:no|number|id)?\s*(?:is|:|=|-)?\s*)([2-9]\d{11})\b"
)

_UPI_PIN_RE = re.compile(
    r"(?i)\b((?:upi\s*pin|mpin|atm\s*pin|tpin|(?<!pin\s)pin(?!\s*code))\s*(?:is|:|=|-)?\s*)(\d{4,6})\b"
)
_CVV_RE = re.compile(
    r"(?i)\b((?:cvv2?|cvc)\s*(?:code|no|number)?\s*(?:is|:|=|-)?\s*)(\d{3,4})\b"
)
_OTP_FORWARD_RE = re.compile(
    r"(?i)\b((?:otp|one[- ]time[- ]password|verification\s*code|auth(?:entication)?\s*code|security\s*code)\s*(?:is|:|=|-)?\s*)(\d{4,8})\b"
)
_OTP_REVERSE_RE = re.compile(
    r"(?i)\b(\d{4,8})(\s+(?:is\s+(?:your|the)\s+(?:otp|one[- ]time[- ]password|verification\s*code)))\b"
)

_PHONE_RE = re.compile(
    r"(?<![\w.])(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)"
)

_NON_CARD_PREFIX_RE = re.compile(
    r"(?i)(?:a/c|acct|account(?:\s*(?:no\.?|num|number))?|utr|rrn|ref(?:erence)?|txn|order|awb|tracking|consignment|shipment|ticket|invoice|rs\.?|inr|₹)\s*(?:no\.?|id|#|:|-)?\s*$"
)
_NON_PHONE_PREFIX_RE = re.compile(
    r"(?i)(?:rs\.?|inr|₹|awb|tracking|consignment|shipment|order|ref(?:erence)?|utr|rrn|txn|ticket|invoice)\s*(?:no\.?|id|#|:|-)?\s*$"
)


def _luhn_valid(digits: str) -> bool:
    total = 0
    reverse_digits = digits[::-1]
    for idx, ch in enumerate(reverse_digits):
        n = int(ch)
        if idx % 2 == 1:
            n *= 2
            if n > 9:
                n -= 9
        total += n
    return total % 10 == 0


def redact_sensitive_data(text: str) -> RedactionResult:
    """Mask sensitive personal and financial secrets while preserving ordinary numbers."""
    counts: dict[str, tuple[str, int]] = {}
    working = text

    def bump(entity_type: str, label: str, n: int = 1) -> None:
        if n <= 0:
            return
        prev_label, prev_count = counts.get(entity_type, (label, 0))
        counts[entity_type] = (prev_label, prev_count + n)

    # 1. Passwords
    working, n = _PASSWORD_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("PASSWORD", "Password", n)

    # 2. PAN numbers
    working, n = _PAN_RE.subn(REDACTED_TOKEN, working)
    bump("PAN", "PAN number", n)

    # 3. Card numbers (grouped 4-4-4-4, contextual, or ungrouped Luhn-valid)
    working, n_grp = _CARD_GROUPED_RE.subn(REDACTED_TOKEN, working)
    bump("CARD", "Card number", n_grp)

    working, n_ctx = _CARD_CONTEXT_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("CARD", "Card number", n_ctx)

    def _replace_ungrouped_card(match: re.Match[str]) -> str:
        prefix_window = working[max(0, match.start() - 28) : match.start()]
        if _NON_CARD_PREFIX_RE.search(prefix_window):
            return match.group(0)
        digits = match.group(0)
        if _luhn_valid(digits):
            bump("CARD", "Card number", 1)
            return REDACTED_TOKEN
        return digits

    working = _CARD_UNGROUPED_RE.sub(_replace_ungrouped_card, working)

    # 4. Bank-account numbers (contextual)
    working, n = _BANK_ACCOUNT_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("BANK_ACCOUNT", "Bank account number", n)

    # 5. Aadhaar numbers (grouped 4-4-4 or contextual 12 digits; skip transaction refs)
    def _replace_aadhaar_grouped(match: re.Match[str]) -> str:
        prefix_window = working[max(0, match.start() - 24) : match.start()]
        if _NON_CARD_PREFIX_RE.search(prefix_window):
            return match.group(0)
        bump("AADHAAR", "Aadhaar number", 1)
        return REDACTED_TOKEN

    working = _AADHAAR_GROUPED_RE.sub(_replace_aadhaar_grouped, working)
    working, n_aad_ctx = _AADHAAR_CONTEXT_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("AADHAAR", "Aadhaar number", n_aad_ctx)

    # 6. UPI PIN / MPIN / ATM PIN (excludes PIN code / postal code)
    def _replace_pin(match: re.Match[str]) -> str:
        full_prefix = match.group(1)
        if re.search(r"(?i)pin\s*code", full_prefix):
            return match.group(0)
        bump("UPI_PIN", "UPI/ATM PIN", 1)
        return f"{full_prefix}{REDACTED_TOKEN}"

    working = _UPI_PIN_RE.sub(_replace_pin, working)

    # 7. CVV / CVC
    working, n = _CVV_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("CVV", "CVV", n)

    # 8. OTPs (forward and reverse phrasings)
    working, n_fwd = _OTP_FORWARD_RE.subn(rf"\1{REDACTED_TOKEN}", working)
    bump("OTP", "OTP", n_fwd)
    working, n_rev = _OTP_REVERSE_RE.subn(rf"{REDACTED_TOKEN}\2", working)
    bump("OTP", "OTP", n_rev)

    # 9. Personal Indian mobile phone numbers (skip currency amounts and tracking/ref IDs)
    def _replace_phone(match: re.Match[str]) -> str:
        prefix_window = working[max(0, match.start() - 24) : match.start()]
        if _NON_PHONE_PREFIX_RE.search(prefix_window):
            return match.group(0)
        # Skip if immediately followed by a decimal fraction (e.g., large amount)
        after = working[match.end() : match.end() + 2]
        if re.match(r"^\.\d", after):
            return match.group(0)
        bump("PHONE", "Phone number", 1)
        return REDACTED_TOKEN

    working = _PHONE_RE.sub(_replace_phone, working)

    entities = [
        RedactedEntityCount(entity_type=k, label=lbl, count=cnt)
        for k, (lbl, cnt) in counts.items()
        if cnt > 0
    ]

    return RedactionResult(
        redacted_text=working,
        entities_masked=entities,
        was_modified=(working != text),
    )
