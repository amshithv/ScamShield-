import type { RiskLevel } from "../types/triage";

/**
 * Generates a short, privacy-safe warning to share with family or friends.
 * Strictly NEVER includes the user's original message, redacted text, or any pasted quotes/numbers.
 */
export function buildSafeFamilyWarning(
  scamCategory: string,
  riskLevel: RiskLevel,
): string {
  const byCategory: Record<string, string> = {
    bank_kyc:
      "Family Safety Alert: Be careful of fake Bank/KYC SMS or WhatsApp messages claiming your account will be blocked. Never click links or share OTPs/PINs—check status only inside your official bank app.",
    upi_payment:
      "Family Safety Alert: Watch out for fake UPI refund or prize messages. On UPI, entering your UPI PIN or scanning a QR code ALWAYS sends money out—never do this to receive money.",
    courier_parcel:
      "Family Safety Alert: Beware of fake courier or India Post messages asking for a small Rs. 10–50 re-delivery fee on a link. Always track parcels only by typing the official courier website yourself.",
    fake_job:
      "Family Safety Alert: Be cautious of part-time job or task offers on WhatsApp/Telegram asking for a 'refundable' registration or security fee. Legitimate employers do not charge fees to hire you.",
    investment:
      "Family Safety Alert: Be careful of WhatsApp/Telegram VIP stock or trading groups promising guaranteed high returns. Always verify advisors on SEBI's official website before investing.",
    authority_impersonation:
      "Family Safety Alert: Police, CBI, ED, or TRAI NEVER conduct 'digital arrests' on video calls or ask you to transfer money to a 'safe account'. Hang up and tell family immediately.",
  };

  if (scamCategory in byCategory) {
    return byCategory[scamCategory];
  }

  if (riskLevel === "HIGH_RISK" || riskLevel === "SUSPICIOUS") {
    return "Family Safety Alert: Watch out for messages using urgency or threats to push you to click a link, pay a fee, or share OTP/UPI PINs. Always pause and verify via the official app or website directly.";
  }

  return "Family Safety Reminder: Before clicking links, paying fees, or sharing OTPs/UPI PINs from any unexpected message, pause and verify independently through an official app or website.";
}
