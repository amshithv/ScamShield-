export const REDACTED_TOKEN = "[REDACTED]";

export interface ClientRedactedEntity {
  entityType: string;
  label: string;
  count: number;
}

export interface ClientRedactionResult {
  redactedText: string;
  entitiesMasked: ClientRedactedEntity[];
  wasModified: boolean;
}

const PASSWORD_RE = /\b((?:password|passcode|pwd)\s*(?:is|:|=)\s*)(?!\[REDACTED\])([^\s,;]{3,32})/gi;
const PAN_RE = /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/g;
const CARD_GROUPED_RE = /\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/g;
const CARD_CONTEXT_RE =
  /\b((?:card|debit\s*card|credit\s*card|visa|mastercard|rupay)\s*(?:no|number|#)?\s*(?:is|:|=|-)?\s*)(\d{13,19})\b/gi;
const CARD_UNGROUPED_RE = /(?<!\d)\d{13,19}(?!\d)/g;

const BANK_ACCOUNT_RE =
  /\b((?:a\/c|acct|acc(?:ount)?(?:\s*(?:no|num|number))?|bank\s*a\/c|sb\s*a\/c)\s*(?:no\.?|#|:|is|-)?\s*)(\d{9,18})\b/gi;

const AADHAAR_GROUPED_RE = /\b[2-9]\d{3}[\s-]\d{4}[\s-]\d{4}\b/g;
const AADHAAR_CONTEXT_RE =
  /\b((?:aadhaar|aadhar|uidai)\s*(?:no|number|id)?\s*(?:is|:|=|-)?\s*)([2-9]\d{11})\b/gi;

const UPI_PIN_RE =
  /\b((?:upi\s*pin|mpin|atm\s*pin|tpin|pin)\s*(?:is|:|=|-)?\s*)(\d{4,6})\b/gi;
const CVV_RE = /\b((?:cvv2?|cvc)\s*(?:code|no|number)?\s*(?:is|:|=|-)?\s*)(\d{3,4})\b/gi;
const OTP_FORWARD_RE =
  /\b((?:otp|one[- ]time[- ]password|verification\s*code|auth(?:entication)?\s*code|security\s*code)\s*(?:is|:|=|-)?\s*)(\d{4,8})\b/gi;
const OTP_REVERSE_RE =
  /\b(\d{4,8})(\s+(?:is\s+(?:your|the)\s+(?:otp|one[- ]time[- ]password|verification\s*code)))\b/gi;

const PHONE_RE = /(?<![\w.])(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;

const NON_CARD_PREFIX_RE =
  /(?:a\/c|acct|account(?:\s*(?:no\.?|num|number))?|utr|rrn|ref(?:erence)?|txn|order|awb|tracking|consignment|shipment|ticket|invoice|rs\.?|inr|₹)\s*(?:no\.?|id|#|:|-)?\s*$/i;
const NON_PHONE_PREFIX_RE =
  /(?:rs\.?|inr|₹|awb|tracking|consignment|shipment|order|ref(?:erence)?|utr|rrn|txn|ticket|invoice)\s*(?:no\.?|id|#|:|-)?\s*$/i;

function luhnValid(digits: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number.parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

/**
 * Client-side context-aware sensitive data redaction.
 * Runs locally BEFORE any network transmission so raw secrets never leave the browser.
 */
export function redactSensitiveData(text: string): ClientRedactionResult {
  const counts = new Map<string, { label: string; count: number }>();

  const bump = (entityType: string, label: string, inc = 1) => {
    if (inc <= 0) return;
    const prev = counts.get(entityType);
    counts.set(entityType, { label, count: (prev?.count ?? 0) + inc });
  };

  let working = text;

  // 1. Passwords
  working = working.replace(PASSWORD_RE, (_full, prefix: string) => {
    bump("PASSWORD", "Password");
    return `${prefix}${REDACTED_TOKEN}`;
  });

  // 2. PAN numbers
  working = working.replace(PAN_RE, () => {
    bump("PAN", "PAN number");
    return REDACTED_TOKEN;
  });

  // 3. Card numbers
  working = working.replace(CARD_GROUPED_RE, () => {
    bump("CARD", "Card number");
    return REDACTED_TOKEN;
  });
  working = working.replace(CARD_CONTEXT_RE, (_full, prefix: string) => {
    bump("CARD", "Card number");
    return `${prefix}${REDACTED_TOKEN}`;
  });
  working = working.replace(CARD_UNGROUPED_RE, (digits, offset: number, src: string) => {
    const prefixWindow = src.slice(Math.max(0, offset - 28), offset);
    if (NON_CARD_PREFIX_RE.test(prefixWindow)) {
      return digits;
    }
    if (luhnValid(digits)) {
      bump("CARD", "Card number");
      return REDACTED_TOKEN;
    }
    return digits;
  });

  // 4. Bank-account numbers (contextual)
  working = working.replace(BANK_ACCOUNT_RE, (_full, prefix: string) => {
    bump("BANK_ACCOUNT", "Bank account number");
    return `${prefix}${REDACTED_TOKEN}`;
  });

  // 5. Aadhaar numbers (skip transaction references)
  working = working.replace(AADHAAR_GROUPED_RE, (match, offset: number, src: string) => {
    const prefixWindow = src.slice(Math.max(0, offset - 24), offset);
    if (NON_CARD_PREFIX_RE.test(prefixWindow)) {
      return match;
    }
    bump("AADHAAR", "Aadhaar number");
    return REDACTED_TOKEN;
  });
  working = working.replace(AADHAAR_CONTEXT_RE, (_full, prefix: string) => {
    bump("AADHAAR", "Aadhaar number");
    return `${prefix}${REDACTED_TOKEN}`;
  });

  // 6. UPI / ATM / MPIN (skip postal PIN code)
  working = working.replace(UPI_PIN_RE, (match, prefix: string) => {
    if (/pin\s*code/i.test(prefix)) {
      return match;
    }
    bump("UPI_PIN", "UPI/ATM PIN");
    return `${prefix}${REDACTED_TOKEN}`;
  });

  // 7. CVV / CVC
  working = working.replace(CVV_RE, (_full, prefix: string) => {
    bump("CVV", "CVV");
    return `${prefix}${REDACTED_TOKEN}`;
  });

  // 8. OTPs
  working = working.replace(OTP_FORWARD_RE, (_full, prefix: string) => {
    bump("OTP", "OTP");
    return `${prefix}${REDACTED_TOKEN}`;
  });
  working = working.replace(OTP_REVERSE_RE, (_full, _digits: string, suffix: string) => {
    bump("OTP", "OTP");
    return `${REDACTED_TOKEN}${suffix}`;
  });

  // 9. Personal phone numbers (skip currency amounts and tracking/ref IDs)
  working = working.replace(PHONE_RE, (match, offset: number, src: string) => {
    const prefixWindow = src.slice(Math.max(0, offset - 24), offset);
    if (NON_PHONE_PREFIX_RE.test(prefixWindow)) {
      return match;
    }
    const after = src.slice(offset + match.length, offset + match.length + 2);
    if (/^\.\d/.test(after)) {
      return match;
    }
    bump("PHONE", "Phone number");
    return REDACTED_TOKEN;
  });

  const entitiesMasked: ClientRedactedEntity[] = Array.from(counts.entries()).map(
    ([entityType, info]) => ({
      entityType,
      label: info.label,
      count: info.count,
    }),
  );

  return {
    redactedText: working,
    entitiesMasked,
    wasModified: working !== text,
  };
}

/**
 * Defang URLs for safe visual display without altering stored evidence values.
 */
export function defangTextUrls(input: string): string {
  return input.replace(/https?:\/\/([^\s]+)/gi, (_full, rest: string) => {
    const safeHost = rest.replace(/\./g, "[.]");
    return `hxxps://${safeHost}`;
  });
}
