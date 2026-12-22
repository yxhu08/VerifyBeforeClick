import type { DemoCheckResult, DemoRiskLevel } from '../types/checker';

export interface UrlValidationResult {
  isValid: boolean;
  normalizedUrl: string;
  error?: string;
}

/**
 * Validates basic URL formatting on the client before running a demo preview.
 */
export function validateUrlInput(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isValid: false,
      normalizedUrl: '',
      error: 'Please enter a website URL (for example, https://example.com).',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      isValid: false,
      normalizedUrl: '',
      error: 'A valid URL cannot contain spaces. Please check the link and try again.',
    };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    const host = parsed.hostname;

    if (!host || !host.includes('.') || host.startsWith('.') || host.endsWith('.')) {
      return {
        isValid: false,
        normalizedUrl: '',
        error: 'Please enter a complete domain name such as example.in or https://site.com.',
      };
    }

    const tld = host.split('.').pop() ?? '';
    if (tld.length < 2 || !/^[a-z0-9-]+$/i.test(tld)) {
      return {
        isValid: false,
        normalizedUrl: '',
        error: 'That domain extension looks incomplete. Please check the URL formatting.',
      };
    }

    return {
      isValid: true,
      normalizedUrl: withProtocol,
    };
  } catch {
    return {
      isValid: false,
      normalizedUrl: '',
      error: 'Please enter a valid website URL format (e.g. https://example.com).',
    };
  }
}

function buildResult(
  mode: DemoCheckResult['mode'],
  inputSummary: string,
  riskLevel: DemoRiskLevel,
  headline: string,
  signals: string[],
  nextSteps: string[]
): DemoCheckResult {
  const riskLabelMap: Record<DemoRiskLevel, string> = {
    high: 'High Risk Indicators (Demo)',
    caution: 'Caution Advised (Demo)',
    low: 'Low Risk Indicators (Demo)',
  };

  return {
    mode,
    inputSummary,
    riskLevel,
    riskLabel: riskLabelMap[riskLevel],
    headline,
    signals,
    nextSteps,
    checkedAtLabel: 'Simulated Frontend Preview — No Live Scan Performed',
  };
}

export function runDemoUrlCheck(normalizedUrl: string): DemoCheckResult {
  const lower = normalizedUrl.toLowerCase();
  const parsed = new URL(normalizedUrl);
  const host = parsed.hostname.toLowerCase();

  const suspiciousKeywords = [
    'kyc',
    'verify',
    'alert',
    'claim',
    'refund',
    'upi',
    'offer',
    'intern',
    'bonus',
    'reward',
    'login',
    'parcel',
    'redelivery',
    'pay-registration',
    'cashback',
  ];

  const matchedKeywords = suspiciousKeywords.filter((kw) => lower.includes(kw));
  const usesHttp = normalizedUrl.startsWith('http://');
  const hasManyHyphens = (host.match(/-/g) ?? []).length >= 2;
  const isOfficialGovOrEdu = host.endsWith('.gov.in') || host.endsWith('.nic.in') || host.endsWith('.ac.in');

  if (matchedKeywords.length >= 2 || (matchedKeywords.length >= 1 && hasManyHyphens)) {
    return buildResult(
      'url',
      normalizedUrl,
      'high',
      'This sample link matches common phishing or scam URL patterns.',
      [
        `Detected high-risk keywords in URL structure: ${matchedKeywords.slice(0, 4).join(', ')}.`,
        hasManyHyphens
          ? 'Multiple hyphens in the domain name — a frequent lookalike pattern.'
          : 'URL structure resembles urgent verification or fee-collection bait.',
        usesHttp
          ? 'Unencrypted HTTP protocol detected instead of HTTPS.'
          : 'Simulated pattern preview only — real domain ownership & SSL certificates were not queried.',
      ],
      [
        'Do not enter passwords, OTPs, Aadhaar/PAN numbers, or UPI PINs on unfamiliar links.',
        'Open the official organization website by typing its verified address directly.',
        'Remember: this is a frontend demo preview, not a live threat intelligence scan.',
      ]
    );
  }

  if (matchedKeywords.length === 1 || usesHttp || hasManyHyphens) {
    return buildResult(
      'url',
      normalizedUrl,
      'caution',
      'Some formatting or keyword cues warrant verification before interacting.',
      [
        matchedKeywords.length > 0
          ? `Contains sensitive action keyword ("${matchedKeywords[0]}") often used in social engineering.`
          : 'Unusual domain formatting or unencrypted HTTP scheme detected.',
        'Frontend demo mode does not verify live DNS age, WHOIS records, or webpage scripts.',
      ],
      [
        'Double-check the exact spelling of the domain name before logging in or paying.',
        'Look up official customer support channels independently rather than trusting a forwarded link.',
      ]
    );
  }

  return buildResult(
    'url',
    normalizedUrl,
    'low',
    isOfficialGovOrEdu
      ? 'URL uses a recognized institutional domain structure in this demo preview.'
      : 'No obvious suspicious URL keywords matched in this basic formatting demo.',
    [
      'URL syntax and domain formatting appear standard.',
      isOfficialGovOrEdu
        ? 'Domain ends with a regulated Indian institutional suffix (.gov.in / .nic.in / .ac.in).'
        : 'Demo check only inspected text formatting — live webpage content was not scanned.',
    ],
    [
      'Still verify HTTPS padlock and exact domain spelling before sharing sensitive data.',
      'Treat unexpected links from strangers with caution regardless of URL appearance.',
    ]
  );
}

export function runDemoMessageCheck(rawMessage: string): DemoCheckResult {
  const lower = rawMessage.toLowerCase();
  const signals: string[] = [];

  if (/(upi|pin|qr|refund|cashback|collect)/.test(lower)) {
    signals.push('Mentions UPI, QR scan, PIN, or instant cashback/refund claims.');
  }
  if (/(fee|deposit|registration|pay rs|rs\.?\s*\d+|₹\s*\d+)/.test(lower)) {
    signals.push('Requests money, a deposit, or a small verification fee.');
  }
  if (/(urgent|immediately|within \d+|blocked|suspended|expired|hold|last chance)/.test(lower)) {
    signals.push('Uses urgency or threat language to pressure quick action.');
  }
  if (/(telegram|whatsapp|part-time|daily|liking|internship|hr group)/.test(lower)) {
    signals.push('Matches common remote-job, Telegram task, or fake internship pitches.');
  }
  if (/(http:\/\/|https:\/\/|\.apk|bit\.ly|tinyurl)/.test(lower)) {
    signals.push('Contains an embedded link or file reference urging you to click.');
  }

  const riskLevel: DemoRiskLevel =
    signals.length >= 2 ? 'high' : signals.length === 1 ? 'caution' : 'low';

  if (riskLevel === 'high') {
    return buildResult(
      'message',
      `${rawMessage.trim().slice(0, 90)}${rawMessage.trim().length > 90 ? '...' : ''}`,
      'high',
      'Multiple social-engineering and scam indicators detected in message text.',
      signals,
      [
        'Never scan a QR code or enter a UPI PIN to "receive" a refund or prize.',
        'Do not pay upfront registration or onboarding deposits for internships or jobs.',
        'Block and report the sender inside WhatsApp/SMS, and verify via official apps only.',
      ]
    );
  }

  if (riskLevel === 'caution') {
    return buildResult(
      'message',
      `${rawMessage.trim().slice(0, 90)}${rawMessage.trim().length > 90 ? '...' : ''}`,
      'caution',
      'One potential caution signal was spotted in this message preview.',
      [
        ...signals,
        'Frontend demo mode checks keyword patterns only — context from sender identity matters.',
      ],
      [
        'Verify the sender through an independent, official contact number or website.',
        'Avoid clicking embedded links or sharing OTPs until confirmed.',
      ]
    );
  }

  return buildResult(
    'message',
    `${rawMessage.trim().slice(0, 90)}${rawMessage.trim().length > 90 ? '...' : ''}`,
    'low',
    'No common scam phrases matched in this demo keyword preview.',
    [
      'No urgent payment, UPI PIN, or upfront-fee triggers matched.',
      'Note: Real scam messages can still use personalized text not covered by basic demo rules.',
    ],
    [
      'Stay cautious if the sender is unknown or asks for money, OTPs, or personal documents.',
    ]
  );
}

export function runDemoImageCheck(
  fileName: string,
  presetType?: 'upi-collect' | 'fake-internship'
): DemoCheckResult {
  if (presetType === 'upi-collect') {
    return buildResult(
      'image',
      `Sample Screenshot: ${fileName}`,
      'high',
      'Demo preview flags a classic UPI "Collect Request" payment trap.',
      [
        'Screenshot scenario illustrates a "Pay / Approve" prompt disguised as a refund credit.',
        'Prompt urges entering a UPI PIN immediately to claim money.',
        'Simulated demo assessment — no actual OCR or image forensics ran on a server.',
      ],
      [
        'Decline any UPI request asking for your PIN when someone claims they are sending you money.',
        'Verify transaction history directly in your banking app.',
      ]
    );
  }

  if (presetType === 'fake-internship') {
    return buildResult(
      'image',
      `Sample Screenshot: ${fileName}`,
      'high',
      'Demo preview highlights red flags typical of fake internship offer letters.',
      [
        'Offer letter template demands an "onboarding / verification fee" before joining.',
        'Sender contact details do not match an official corporate domain.',
        'Simulated demo assessment — uploaded visuals stay locally in your browser.',
      ],
      [
        'Confirm any internship directly on the company’s official careers portal.',
        'Never transfer money for training kits, ID cards, or offer confirmation.',
      ]
    );
  }

  return buildResult(
    'image',
    `Local Image Selected: ${fileName}`,
    'caution',
    'Screenshot preview loaded locally — simulated pattern guidance shown below.',
    [
      `File "${fileName}" stayed on your device and was not uploaded to any server.`,
      'Live OCR text extraction and visual brand-tampering AI are not connected in this frontend demo.',
      'Check the image manually for misspellings, urgent payment demands, QR collect traps, or unofficial domains.',
    ],
    [
      'If the screenshot shows a payment request or QR code, pause before scanning or entering any PIN.',
      'Compare any logo, email, or phone number shown against the official organization website.',
    ]
  );
}
