import type {
  DemoStatItem,
  FeatureItem,
  HowItWorksStep,
  SafetyGuideItem,
  SafetyTipItem,
  ScamScenarioItem,
} from '../types/checker';

export const BRAND_NAME = 'VerifyBeforeClick';

export const BRAND_TAGLINE =
  'In a world where opportunities are just one click away, knowing which click to trust could make all the difference.';

export const HERO_PRIVACY_NOTE =
  'Your online safety starts with one simple check.';

export const FOOTER_DISCLAIMER =
  'VerifyBeforeClick provides risk indicators and educational information. Results are not a guarantee that a website, message or transaction is safe or unsafe.';

/**
 * Placeholder statistics structured for easy replacement with live backend data later.
 */
export const DEMO_STATISTICS: DemoStatItem[] = [
  {
    id: 'websites-checked',
    label: 'Websites checked',
    badge: 'Demo',
    placeholderValue: 'Demo',
    description:
      'Placeholder metric — live verification volume will appear here once backend scanning is connected.',
  },
  {
    id: 'scam-patterns-detected',
    label: 'Scam patterns detected',
    badge: 'Demo',
    placeholderValue: 'Demo',
    description:
      'Placeholder metric — tracks recurring phishing, lookalike domain, and payment-trap indicators.',
  },
  {
    id: 'community-reports',
    label: 'Community reports',
    badge: 'Demo',
    placeholderValue: 'Demo',
    description:
      'Placeholder metric — reserved for verified user-submitted scam reports across India.',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: '01',
    title: 'Submit',
    description: 'Paste a suspicious link, message or upload an image.',
    iconName: 'upload',
  },
  {
    stepNumber: '02',
    title: 'Analyse',
    description:
      'The platform examines available security signals and suspicious patterns.',
    iconName: 'radar',
  },
  {
    stepNumber: '03',
    title: 'Understand',
    description:
      'Receive a clear risk assessment with reasons and recommended next steps.',
    iconName: 'shieldCheck',
  },
];

export const PLATFORM_FEATURES: FeatureItem[] = [
  {
    id: 'website-safety-checker',
    title: 'Website Safety Checker',
    subtitle: 'Domain & link signal preview',
    description:
      'Inspect unfamiliar URLs, shortened links, and lookalike storefronts before entering credentials or card details.',
    highlights: [
      'Spot brand-impersonating domain spellings',
      'Flag urgent KYC, bank, or cashback bait links',
      'Check basic URL formatting and protocol cues',
    ],
    iconName: 'globe',
    targetTab: 'url',
  },
  {
    id: 'message-scam-detector',
    title: 'Message Scam Detector',
    subtitle: 'SMS, WhatsApp, Telegram & email',
    description:
      'Review forwarded texts, unknown job invitations, and panic-inducing payment alerts for social engineering tactics.',
    highlights: [
      'Detect artificial urgency & account-freeze threats',
      'Identify upfront registration or processing fee traps',
      'Highlight suspicious payment or APK download prompts',
    ],
    iconName: 'message',
    targetTab: 'message',
  },
  {
    id: 'screenshot-scam-analysis',
    title: 'Screenshot Scam Analysis',
    subtitle: 'Visual red-flag guidance',
    description:
      'Preview screenshots of payment requests, QR codes, or fake offer letters to understand common manipulation cues.',
    highlights: [
      'Review UPI "Collect Request" vs receiving money traps',
      'Examine fake courier, customs, or invoice receipts',
      'Compare official verification steps before paying',
    ],
    iconName: 'image',
    targetTab: 'image',
  },
  {
    id: 'indian-scam-awareness',
    title: 'Indian Scam Awareness',
    subtitle: 'Built for everyday Indian digital life',
    description:
      'Plain-language threat awareness tailored to Indian students, job seekers, families, and small businesses.',
    highlights: [
      'Covers UPI, WhatsApp, Telegram, and job portals',
      'Explains red flags without confusing security jargon',
      'Includes national cybercrime reporting guidance',
    ],
    iconName: 'shieldAlert',
  },
];

export const INDIAN_SCAM_SCENARIOS: ScamScenarioItem[] = [
  {
    id: 'fake-internships',
    title: 'Fake internship and job offers',
    category: 'Students & Job Seekers',
    summary:
      'Fraudsters pose as reputable IT firms or HR agencies offering remote internships, then demand a "refundable training fee" or security deposit.',
    redFlags: [
      'Asks for ₹499–₹2,500 registration or laptop verification fee',
      'Offer letter sent from free webmail instead of official domain',
      'No real interview process before demanding payment',
    ],
    exampleHook: 'Guaranteed stipend internship — pay ₹999 onboarding fee today.',
  },
  {
    id: 'upi-scams',
    title: 'UPI payment scams',
    category: 'Payments & Marketplaces',
    summary:
      'Scammers send a UPI "Collect" request or QR code claiming you will receive money, tricking victims into entering their UPI PIN to debit funds.',
    redFlags: [
      'You NEVER need to enter a UPI PIN to receive money',
      'QR codes scanned in chat to "claim cashback or refunds"',
      'Urgent buyer on classifieds insisting on instant QR scan',
    ],
    exampleHook: 'Scan this QR and enter your PIN to receive your ₹4,000 refund.',
  },
  {
    id: 'fake-shopping',
    title: 'Fake shopping websites',
    category: 'E-Commerce & Social Ads',
    summary:
      'Flashy social media ads advertise branded electronics or festive clothing at 80% off on newly registered clone websites with no COD or real support.',
    redFlags: [
      'Unrealistic 70–90% discounts on flagship products',
      'Prepaid-only checkout with broken return policy pages',
      'Misspelled brand domain names (.shop / .xyz / random hyphens)',
    ],
    exampleHook: 'Festive Clearance: Premium earbuds at ₹299 — Offer ends in 04:12!',
  },
  {
    id: 'whatsapp-telegram',
    title: 'WhatsApp and Telegram scams',
    category: 'Messaging Apps',
    summary:
      'Unsolicited messages promise daily income for liking videos or reviewing hotels, initially paying small amounts before locking larger "VIP tasks".',
    redFlags: [
      'Part-time "like & earn" or hotel rating tasks on Telegram',
      'Requests to deposit money into "merchant task" groups',
      'Unknown international numbers posing as HR managers',
    ],
    exampleHook: 'Earn ₹3,000–₹8,000 daily from home by rating brand pages!',
  },
  {
    id: 'phishing-messages',
    title: 'Phishing messages',
    category: 'Banking & KYC Alerts',
    summary:
      'Urgent SMS or emails claim your bank account, PAN, SIM card, or electricity connection will be blocked tonight unless you click a link.',
    redFlags: [
      'Threatens immediate disconnection or account suspension',
      'Uses shortened URLs or non-official domains for KYC updates',
      'Requests OTP, Aadhaar, PAN, or net-banking credentials',
    ],
    exampleHook: 'Dear Customer, your KYC expired. Update immediately to avoid block.',
  },
  {
    id: 'fake-delivery',
    title: 'Fake delivery notifications',
    category: 'Courier & Logistics',
    summary:
      'Messages pretend a parcel is held at customs or needs an address update with a ₹10–₹50 redelivery fee to harvest card details.',
    redFlags: [
      'Asks for small card payment to "release" an unexpected parcel',
      'Generic tracking link unrelated to official courier sites',
      'Prompts installing an `.apk` tracking app outside app stores',
    ],
    exampleHook: 'Your package could not be delivered. Pay ₹25 redelivery fee via link.',
  },
];

export const SAFETY_TIPS: SafetyTipItem[] = [
  {
    id: 'pin-rule',
    title: 'No PIN is needed to receive money',
    description:
      'On UPI apps, entering your UPI PIN or scanning a QR code always sends money out — never brings money in.',
  },
  {
    id: 'domain-check',
    title: 'Inspect the real domain name carefully',
    description:
      'Scammers hide behind subdomains and subtle typos (like `brand-support-in.com`). Check the characters right before `.com` or `.in`.',
  },
  {
    id: 'no-rush',
    title: 'Pause when a message creates panic',
    description:
      '"Account blocked in 2 hours" or "Last 5 minutes for job slot" are classic pressure tactics designed to stop you from verifying.',
  },
  {
    id: 'no-apk',
    title: 'Never install `.apk` files from chats',
    description:
      'Legitimate banks, couriers, and government services never send Android `.apk` installation files over WhatsApp or SMS.',
  },
];

export const SAFETY_GUIDES: SafetyGuideItem[] = [
  {
    id: 'upi-safety-guide',
    title: 'UPI & Digital Payment Safety Checklist',
    audience: 'Everyday Payments',
    summary:
      'Verify every collect request, QR code, and refund claim before approving a transaction.',
    checklist: [
      'Verify the payee name shown inside your UPI app before entering your PIN.',
      'Decline unexpected "Collect Requests" from buyers on OLX, Quikr, or Facebook Marketplace.',
      'Never share screen-access apps (AnyDesk, TeamViewer, QuickSupport) with callers claiming to be bank support.',
    ],
  },
  {
    id: 'job-internship-guide',
    title: 'Spotting Fake Internships & Work-From-Home Traps',
    audience: 'Students & Graduates',
    summary:
      'Protect your savings and personal documents when applying for internships or part-time work.',
    checklist: [
      'Never pay a "registration fee", "training deposit", or "document verification fee" for a job or internship.',
      'Verify recruiter email addresses against the company’s official website domain.',
      'Avoid Telegram/WhatsApp "prepaid task" groups that ask you to deposit money to unlock bigger payouts.',
    ],
  },
  {
    id: 'what-to-do-if-scammed',
    title: 'Immediate Action If You Shared Details or Paid a Scammer',
    audience: 'Emergency Response (India)',
    summary:
      'Acting within the first golden hour improves the chance of freezing fraudulent fund transfers.',
    checklist: [
      'Call the National Cyber Crime Helpline immediately at 1930 (India) and report at cybercrime.gov.in.',
      'Contact your bank or UPI provider’s official fraud helpline to freeze compromised accounts or cards.',
      'Save screenshots of chats, transaction IDs (UTR), phone numbers, and URLs as evidence.',
    ],
  },
];

export const URL_SAMPLES = [
  { label: 'Fake KYC Link (Demo)', value: 'https://sbi-kyc-verify-alert.example/login' },
  { label: 'Internship Fee Trap (Demo)', value: 'https://campus-intern-offer.in/pay-registration' },
  { label: 'Official Portal Example', value: 'https://cybercrime.gov.in' },
];

export const MESSAGE_SAMPLES = [
  {
    label: 'Fake UPI Refund SMS',
    value:
      'Dear user, your cashback of Rs 4,999 is approved! Scan our UPI QR code and enter your UPI PIN within 10 minutes to credit amount immediately: http://upi-claim-now.example',
  },
  {
    label: 'WhatsApp Part-Time Job',
    value:
      'Hello! Part-time remote work opportunity. Earn Rs 3,500 daily by liking YouTube videos. Join our Telegram HR group and pay Rs 500 refundable onboarding deposit.',
  },
  {
    label: 'Fake Delivery Alert',
    value:
      'India Post: Your parcel is on hold due to incomplete address. Update details and pay Rs 25 redelivery fee within 2 hours at http://track-parcel-update.example',
  },
];
