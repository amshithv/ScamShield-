import type {
  ClickedLinkSubChoice,
  EmergencyWorkflowId,
  GuidedEmergencyWorkflow,
  ReportingOption,
} from "../types/triage";

export const VERIFIED_OFFICIAL_CHANNELS: Record<
  "helpline_1930" | "cybercrime_portal" | "chakshu_portal" | "bank_official" | "emergency_112",
  ReportingOption
> = {
  helpline_1930: {
    id: "helpline-1930",
    name: "National Cyber Fraud Helpline (I4C / MHA)",
    channelType: "Official Helpline",
    contactValue: "1930",
    whenToUse:
      "Call immediately during financial fraud ('Golden Hour') so authorities and banks can attempt to flag or hold transactions.",
  },
  cybercrime_portal: {
    id: "cybercrime-portal",
    name: "National Cyber Crime Reporting Portal",
    channelType: "Official Gov Portal",
    contactValue: "https://www.cybercrime.gov.in/",
    href: "https://www.cybercrime.gov.in/",
    whenToUse:
      "File a formal cybercrime report with UTR/transaction IDs, screenshots, and URLs, and save your acknowledgement number.",
  },
  chakshu_portal: {
    id: "chakshu-portal",
    name: "Sanchar Saathi — Chakshu (DoT)",
    channelType: "Official Gov Portal",
    contactValue: "https://sancharsaathi.gov.in/sfc/",
    href: "https://sancharsaathi.gov.in/sfc/",
    whenToUse:
      "Report suspected fraud SMS, WhatsApp messages, or impersonation calls when no money has been lost.",
  },
  bank_official: {
    id: "bank-official",
    name: "Your Bank or Payment Provider (Official Channel)",
    channelType: "Bank / Payment App",
    contactValue: "Helpline on back of your card or inside your official bank/UPI app",
    whenToUse:
      "Report exposure, block or freeze affected cards/UPI/net banking, or raise a transaction dispute immediately.",
  },
  emergency_112: {
    id: "emergency-112",
    name: "National Emergency Response Number",
    channelType: "Emergency Services",
    contactValue: "112",
    whenToUse:
      "Call 112 if you face immediate physical threats, harassment, or urgent personal safety risks.",
  },
};

export const CLICKED_LINK_BRANCHES: Record<
  ClickedLinkSubChoice,
  {
    id: ClickedLinkSubChoice;
    label: string;
    firstActionHeadline: string;
    firstActionDetail: string;
    steps: string[];
    escalateTo?: { workflowId: EmergencyWorkflowId; buttonLabel: string };
  }
> = {
  opened_only: {
    id: "opened_only",
    label: "I only opened the webpage (no details entered, nothing downloaded)",
    firstActionHeadline:
      "Close the webpage tab immediately and do not enter any details or tap anything else on it.",
    firstActionDetail:
      "Simply opening a webpage rarely compromises accounts by itself if you did not enter passwords/OTPs or install an app.",
    steps: [
      "Close the browser tab right away and clear recent site data/cookies if you want extra peace of mind.",
      "Check your phone's Downloads folder to be certain no unknown file (.apk or installer) was saved automatically.",
      "Do not reopen the link to 'check' or 'cancel' anything.",
      "Verify the original claim only by opening the organization's official app or typing its official website yourself.",
    ],
  },
  entered_details: {
    id: "entered_details",
    label: "I entered information (OTP, password, PIN, card, or personal info)",
    firstActionHeadline:
      "Contact your bank or payment provider via official channels immediately and change exposed passwords from a trusted device.",
    firstActionDetail:
      "Details typed into a fake webpage go directly to the scammer. Acting quickly helps lock down affected accounts.",
    steps: [
      "Call your bank using the official number on the back of your card or inside your official bank app to block affected cards, UPI, or net banking.",
      "From a clean, trusted device, change any password or PIN you entered—and change passwords on any other account where you reused it.",
      "Watch SMS and email alerts closely for unauthorized logins or transactions.",
      "Keep a screenshot of the fake webpage URL (without revisiting it) and report it on Chakshu (sancharsaathi.gov.in/sfc/).",
    ],
    escalateTo: {
      workflowId: "shared_info",
      buttonLabel: "Open full Shared Information guide",
    },
  },
  downloaded_app: {
    id: "downloaded_app",
    label: "I downloaded an unknown file or application (.apk / remote tool)",
    firstActionHeadline:
      "Do NOT open or install the downloaded file. Delete it from your Downloads folder immediately.",
    firstActionDetail:
      "If you already installed or opened the file, disconnect from the internet right away to block remote access.",
    steps: [
      "If you have NOT opened the file: open your Files / Downloads app and delete the downloaded `.apk` or installer immediately.",
      "If you DID install or open it: turn off Wi-Fi and Mobile Data immediately and follow the Remote Access guide.",
      "Run your device's built-in security check (such as Google Play Protect) and review installed apps for unfamiliar names.",
    ],
    escalateTo: {
      workflowId: "remote_access",
      buttonLabel: "Already installed it? Open Remote Access guide",
    },
  },
};

export const EMERGENCY_WORKFLOWS: GuidedEmergencyWorkflow[] = [
  {
    id: "only_received",
    optionNumber: 1,
    track: "prevent",
    optionLabel: "I only received the message.",
    shortDescription: "You have not clicked any link, replied, or shared anything yet.",
    firstActionHeadline:
      "Do not click any link, reply to the sender, call numbers in the message, or share sensitive information.",
    firstActionDetail:
      "Since you paused before acting, your accounts and device have not been exposed through this message.",
    urgency: "routine",
    orderedSteps: [
      "Leave all links untouched and do not call phone numbers provided inside the message.",
      "If you want to check the wording safely, paste it into the Message Analyser above (with any personal numbers removed).",
      "Independently verify whether the message is real using the official verification steps below.",
      "You may block the sender and report suspected fraud communications on Chakshu (https://sancharsaathi.gov.in/sfc/).",
    ],
    doNotDo: [
      "Do not reply 'STOP' or argue with the sender—replying confirms your number is active.",
      "Do not tap shortened links or download attachments to 'see what it is'.",
    ],
    verificationGuidance: [
      "Open the organization's official mobile app directly from your phone home screen.",
      "Or open a fresh browser tab and type the official website address yourself.",
      "If calling customer care, use only the helpline printed on the back of your debit/credit card or inside the official app.",
    ],
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
      VERIFIED_OFFICIAL_CHANNELS.bank_official,
    ],
  },
  {
    id: "clicked_link",
    optionNumber: 2,
    track: "protect",
    optionLabel: "I clicked the link.",
    shortDescription: "Opened a link from SMS or WhatsApp—select what happened next.",
    firstActionHeadline:
      "Close the webpage immediately and check whether any details were entered or any file was downloaded.",
    firstActionDetail:
      "The right containment steps depend on whether you only viewed the page, typed details, or downloaded an app.",
    urgency: "caution",
    orderedSteps: CLICKED_LINK_BRANCHES.opened_only.steps,
    doNotDo: [
      "Do not revisit the link to 'undo' or 'cancel' anything.",
      "Do not install any app or update suggested by the webpage.",
    ],
    verificationGuidance: [
      "Check your official bank or service app directly to confirm whether any genuine notice exists.",
      "Review recent SMS alerts for any unexpected OTP or login notifications.",
    ],
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
      VERIFIED_OFFICIAL_CHANNELS.bank_official,
    ],
  },
  {
    id: "shared_info",
    optionNumber: 3,
    track: "protect",
    optionLabel: "I shared my OTP or personal information.",
    shortDescription: "Disclosed OTP, PIN, card details, password, Aadhaar, or PAN.",
    firstActionHeadline:
      "Contact your bank or payment provider immediately through official channels to secure your accounts.",
    firstActionDetail:
      "Fast action can block exposed cards, UPI IDs, or net banking before unauthorized transactions occur.",
    urgency: "immediate",
    orderedSteps: [
      "Contact your bank or payment provider right away using the official number on the back of your card or inside your official app.",
      "Secure affected accounts: ask the bank to review recent logins/activity and temporarily lock net banking if needed.",
      "Block or secure affected payment instruments where appropriate (temporarily freeze or reissue debit/credit cards and reset/disable compromised UPI handles).",
      "Change exposed passwords, net banking credentials, and email passwords using a separate trusted device (and update any other account sharing that password).",
      "If Aadhaar details were exposed, consider locking your Aadhaar biometrics via the official UIDAI website (uidai.gov.in) or official mAadhaar app.",
    ],
    doNotDo: [
      "Do not share any follow-up 'cancellation OTP' if the caller contacts you again.",
      "Do not search Google for customer-care numbers—use only your card back or official bank app.",
    ],
    verificationGuidance: [
      "Check recent account statements and transaction history inside your official banking app.",
      "Save screenshots of the chat/SMS and caller number in case unauthorized activity appears later.",
    ],
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.bank_official,
      VERIFIED_OFFICIAL_CHANNELS.helpline_1930,
      VERIFIED_OFFICIAL_CHANNELS.cybercrime_portal,
      VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
    ],
  },
  {
    id: "already_paid",
    optionNumber: 4,
    track: "respond",
    optionLabel: "I already made a payment.",
    shortDescription: "Sent money via UPI, bank transfer, wallet, or card.",
    firstActionHeadline:
      "Immediately contact your bank/payment provider, call 1930, and report at https://www.cybercrime.gov.in/.",
    firstActionDetail:
      "Time matters most right now. Follow the 5 prioritised steps below in order and keep your complaint acknowledgement safely.",
    urgency: "immediate",
    orderedSteps: [
      "Immediately contact your bank or payment provider through official channels (inside the app or the number on the back of your card) to report the fraudulent transaction and request a hold/dispute.",
      "Call India's National Cyber Fraud Helpline 1930 immediately.",
      "Submit a detailed online complaint at https://www.cybercrime.gov.in/ under Financial Fraud.",
      "Preserve all transaction IDs (12-digit UTR / RRN / UPI Reference number), payment screenshots, bank SMS alerts, caller phone numbers, and chat history.",
      "Keep the official complaint acknowledgement number safely for bank follow-ups and police records.",
    ],
    doNotDo: [
      "Do not pay any additional 'tax', 'release fee', or 'verification deposit' to get your money back.",
      "Do not trust anyone on social media or search ads claiming they can 'hack or recover lost funds' for a fee.",
      "Do not delete WhatsApp chats, SMS alerts, or call logs—they are needed as evidence.",
    ],
    verificationGuidance: [
      "Verify the exact transaction reference (UTR / RRN), timestamp, and recipient UPI/account inside your official bank or UPI app before calling 1930.",
      "Confirm all complaint updates directly on https://www.cybercrime.gov.in/ using your acknowledgement number.",
    ],
    evidenceChecklist: [
      "12-digit UPI Reference / UTR / RRN transaction number",
      "Screenshot of payment receipt showing amount, date/time, and recipient ID",
      "Bank or UPI SMS alert confirming debit",
      "Scammer's phone number, UPI ID, URL, and full unedited chat screenshots",
      "Complaint acknowledgement number from 1930 / cybercrime.gov.in",
    ],
    recoveryDisclaimer:
      "Important: Acting quickly helps banks and authorities attempt to flag or hold funds, but SCAMSHIELD AI cannot promise or guarantee recovery of lost money.",
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.helpline_1930,
      VERIFIED_OFFICIAL_CHANNELS.cybercrime_portal,
      VERIFIED_OFFICIAL_CHANNELS.bank_official,
    ],
  },
  {
    id: "remote_access",
    optionNumber: 5,
    track: "protect",
    optionLabel: "I installed an unknown application or gave remote access.",
    shortDescription: "Installed an .apk or opened AnyDesk, TeamViewer, QuickSupport, etc.",
    firstActionHeadline:
      "Turn off Wi-Fi and Mobile Data (or enable Airplane Mode) immediately to end the remote session.",
    firstActionDetail:
      "Cutting internet access stops the other person from viewing your screen or reading incoming OTPs while you remove the app.",
    urgency: "immediate",
    orderedSteps: [
      "End suspicious sessions immediately: turn off Wi-Fi and Mobile Data (or turn on Airplane Mode) and hang up any active call.",
      "Uninstall the remote-access app (such as AnyDesk, TeamViewer, QuickSupport, RustDesk) or unknown `.apk` before reconnecting to the internet.",
      "Run your phone's built-in security scan (e.g., Google Play Protect) and check Accessibility/Device Admin permissions for any unfamiliar apps.",
      "Using a separate trusted device, change your net banking, UPI, and primary email passwords.",
      "Contact your bank through official channels if financial information, OTPs, or transactions may have been viewed or affected.",
    ],
    doNotDo: [
      "Do not open any banking or UPI app while the remote-access app is installed or while on a call with the caller.",
      "Do not reconnect to the internet until the suspicious app is completely uninstalled.",
    ],
    verificationGuidance: [
      "Check your bank account statements from a separate trusted device or by calling your bank's official helpline.",
      "Note the name of the app you were asked to install and the caller's phone number for reporting.",
    ],
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.bank_official,
      VERIFIED_OFFICIAL_CHANNELS.helpline_1930,
      VERIFIED_OFFICIAL_CHANNELS.cybercrime_portal,
      VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
    ],
  },
  {
    id: "under_pressure",
    optionNumber: 6,
    track: "protect",
    optionLabel: "Someone is currently threatening or pressuring me.",
    shortDescription: "Active call, 'digital arrest' claim, legal threat, or urgent demands.",
    firstActionHeadline:
      "Stop further payments and stop sharing personal information right now. End the call or chat when it is safe.",
    firstActionDetail:
      "Take a breath. Indian law-enforcement and regulatory agencies (Police, CBI, ED, TRAI, RBI) do NOT conduct 'digital arrests' or demand money transfers over calls.",
    urgency: "immediate",
    orderedSteps: [
      "Stop further payments immediately—do not transfer money to any 'safe', 'escrow', or 'verification' account.",
      "Stop sharing personal information, OTPs, Aadhaar/PAN details, or staying on forced video surveillance.",
      "End suspicious communications when safe: hang up the voice/video call, close the chat, and block the number.",
      "Contact trusted family members, friends, or a colleague right away and tell them what happened.",
      "Verify independently by checking official government portals yourself or visiting a local police station or bank branch.",
      "Seek official assistance if necessary: call 1930 or report on https://www.cybercrime.gov.in/ (or call 112 if you face any immediate physical safety threat).",
    ],
    doNotDo: [
      "Do not obey instructions to stay isolated, keep your camera on, or hide the call from family.",
      "Do not trust scanned 'warrants' or uniformed video callers—these are commonly fabricated.",
    ],
    verificationGuidance: [
      "Check your mobile connections independently on https://sancharsaathi.gov.in rather than trusting a caller claiming SIM disconnection.",
      "Speak with a trusted family member before taking any financial or legal action.",
    ],
    reportingOptions: [
      VERIFIED_OFFICIAL_CHANNELS.helpline_1930,
      VERIFIED_OFFICIAL_CHANNELS.cybercrime_portal,
      VERIFIED_OFFICIAL_CHANNELS.chakshu_portal,
      VERIFIED_OFFICIAL_CHANNELS.emergency_112,
    ],
  },
];
