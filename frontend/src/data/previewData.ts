import type { ReportingOption, SampleMessageItem } from "../types/triage";
import { VERIFIED_OFFICIAL_CHANNELS } from "./emergencyWorkflows";

export const OFFICIAL_REPORTING_CHANNELS: ReportingOption[] = [
  VERIFIED_OFFICIAL_CHANNELS.helpline_1930,
  VERIFIED_OFFICIAL_CHANNELS.cybercrime_portal,
  VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
  VERIFIED_OFFICIAL_CHANNELS.bank_official,
];

export const SAMPLE_MESSAGES: SampleMessageItem[] = [
  {
    id: "sample-bank-kyc",
    title: "Fake bank KYC",
    channel: "SMS",
    categoryLabel: "Bank & KYC Scam",
    scamCategory: "bank_kyc",
    riskPreviewHint: "HIGH_RISK",
    messageText:
      "Dear Customer, Your SBI NetBanking & YONO account will be BLOCKED today at 6:00 PM due to pending PAN/KYC update. Click bit.ly/sbi-kyc-verify-now to update immediately or call +91-9876543210.",
  },
  {
    id: "sample-upi-refund",
    title: "UPI refund scam",
    channel: "WhatsApp",
    categoryLabel: "UPI & Payment Scam",
    scamCategory: "upi_payment",
    riskPreviewHint: "HIGH_RISK",
    messageText:
      "Sir your failed order refund of Rs. 2,499 is approved. Open PhonePe/GPay and click the Collect Request link we sent, then enter your UPI PIN to receive money into your account.",
  },
  {
    id: "sample-courier",
    title: "Fake courier payment",
    channel: "SMS",
    categoryLabel: "Courier & Parcel Scam",
    scamCategory: "courier_parcel",
    riskPreviewHint: "HIGH_RISK",
    messageText:
      "IndiaPost Alert: Your parcel IN884219 could not be delivered due to incomplete address. Pay Rs. 25 re-delivery fee within 12 hours at indiapost-track-update.in/pay else parcel will return.",
  },
  {
    id: "sample-fake-job",
    title: "Fake job registration fee",
    channel: "WhatsApp",
    categoryLabel: "Fake Job & Recruitment Offer",
    scamCategory: "fake_job",
    riskPreviewHint: "HIGH_RISK",
    messageText:
      "Congratulations! Your resume is shortlisted for Part-Time Data Entry / Product Review work (Rs. 3,000–5,000 daily). Join our Telegram HR group and pay Rs. 999 refundable security & ID registration fee to start today.",
  },
  {
    id: "sample-legit-bank",
    title: "Legitimate bank transaction notification",
    channel: "SMS",
    categoryLabel: "Routine Alert (Needs Standard Care)",
    scamCategory: "legitimate_notice",
    riskPreviewHint: "NO_MAJOR_RED_FLAGS",
    messageText:
      "Rs 450.00 debited from A/c XX4821 on 05-12-26 via UPI Ref 634019283712. Avl Bal: Rs 12,340.50. If not done by you, call 1800-XXXX-XXXX or block via official bank app. -HDFCBK",
  },
];

export const SAFETY_CATEGORY_GUIDES = [
  {
    id: "bank-kyc",
    title: "Bank & KYC Scams",
    redFlags: "Same-day account freeze threats, shortened links, requests for OTP or PAN via SMS.",
    safeRule: "Banks never ask for OTPs, PINs, or KYC updates through third-party links.",
  },
  {
    id: "upi-payment",
    title: "UPI & Payment Scams",
    redFlags: "Asking you to enter your UPI PIN or scan a QR code to 'receive' a refund or payment.",
    safeRule: "Entering a UPI PIN always sends money out—it is never required to receive funds.",
  },
  {
    id: "courier-parcel",
    title: "Courier & Parcel Scams",
    redFlags: "Small re-delivery fees (Rs. 10–50) on lookalike domains or fake customs arrest calls.",
    safeRule: "Track parcels only by typing the official courier website yourself.",
  },
  {
    id: "fake-job",
    title: "Fake Job & Task Offers",
    redFlags: "Guaranteed high daily pay, Telegram task groups, and upfront 'refundable' registration fees.",
    safeRule: "Legitimate employers never ask candidates to pay deposits to get hired.",
  },
  {
    id: "investment",
    title: "Investment & Trading Scams",
    redFlags: "WhatsApp/Telegram VIP stock groups, guaranteed high returns, and unlisted trading apps.",
    safeRule: "Verify any advisor or broker on SEBI's official registered intermediary list first.",
  },
];
