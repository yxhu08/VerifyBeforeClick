import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  Globe,
  Info,
  Lock,
  MessageSquareWarning,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  BRAND_TAGLINE,
  HERO_PRIVACY_NOTE,
  MESSAGE_SAMPLES,
  URL_SAMPLES,
} from '../data/platformData';
import type { CheckerTab, DemoCheckResult, DemoRiskLevel } from '../types/checker';
import { validateUrlInput } from '../utils/demoAnalyzer';
import { HeroVisual } from './HeroVisual';

const API_BASE_URL = 'http://127.0.0.1:8000';
const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 20;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface ScanSubmitResponse {
  status: string;
  message?: string;
  url?: string;
  analysis_id?: string;
  detail?: unknown;
}

interface ScanStats {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
}

interface ScanEngineResult {
  engine_name?: string;
  category?: string;
  result?: string | null;
}

interface ScanResultResponse {
  status: string;
  stats?: Partial<ScanStats>;
  results?: Record<string, ScanEngineResult>;
  message?: string;
  detail?: unknown;
}

interface MessageRiskAssessment {
  risk_level: string;
  risk_score: number;
  detected_categories?: string[];
  reasons?: string[];
  recommendations?: string[];
}

interface MessageScanResponse {
  status: string;
  message?: string;
  risk_assessment?: MessageRiskAssessment;
  detail?: unknown;
}

interface ImageScanResponse {
  status: string;
  filename?: string;
  extracted_text?: string;
  message?: string;
  detail?: unknown;
}

function extractApiError(data: { detail?: unknown; message?: string } | null, fallback: string): string {
  if (!data) return fallback;
  if (typeof data.detail === 'string' && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    const firstMsg = (data.detail[0] as { msg?: unknown } | undefined)?.msg;
    if (typeof firstMsg === 'string' && firstMsg.trim()) {
      return firstMsg;
    }
  }
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  return fallback;
}

function buildUrlScanResult(
  url: string,
  stats: ScanStats,
  results?: Record<string, ScanEngineResult>
): DemoCheckResult {
  const { malicious, suspicious, harmless, undetected } = stats;
  const totalEngines = malicious + suspicious + harmless + undetected;

  const flaggedEngines = results
    ? Object.entries(results)
        .filter(([, entry]) => entry?.category === 'malicious' || entry?.category === 'suspicious')
        .slice(0, 5)
        .map(([key, entry]) => {
          const name = entry?.engine_name || key;
          const verdict = entry?.result || entry?.category || 'flagged';
          return `${name} (${verdict})`;
        })
    : [];

  let riskLevel: DemoRiskLevel = 'low';
  let riskLabel = 'Low Risk Indicators';
  let headline =
    'No malicious or suspicious detections were reported. This does not guarantee safety.';
  let nextSteps = [
    'Still verify HTTPS and the exact domain spelling before entering sensitive details.',
    'Stay cautious with unexpected links asking for OTPs, passwords, or UPI PINs.',
  ];

  if (malicious > 0) {
    riskLevel = 'high';
    riskLabel = 'High Risk Detected';
    headline = `VirusTotal engines flagged this URL with ${malicious} malicious detection${malicious === 1 ? '' : 's'}.`;
    nextSteps = [
      'Avoid opening this link or entering passwords, OTPs, card numbers, or UPI PINs.',
      'Access the service only by typing its official domain directly in your browser.',
      'If you already shared banking details, contact your bank and dial 1930 (India) immediately.',
    ];
  } else if (suspicious > 0) {
    riskLevel = 'caution';
    riskLabel = 'Caution Advised';
    headline = `VirusTotal engines marked this URL with ${suspicious} suspicious detection${suspicious === 1 ? '' : 's'}.`;
    nextSteps = [
      'Do not log in, download files, or make payments until you independently verify the site.',
      'Double-check the domain spelling and sender identity through official channels.',
    ];
  }

  const signals = [
    `Malicious detections: ${malicious}`,
    `Suspicious detections: ${suspicious}`,
    `Harmless detections: ${harmless}`,
    `Undetected engines: ${undetected}`,
    `Total engines evaluated: ${totalEngines}`,
  ];

  if (flaggedEngines.length > 0) {
    signals.push(`Flagged engine detections: ${flaggedEngines.join(', ')}`);
  }

  return {
    mode: 'url',
    inputSummary: url,
    riskLevel,
    riskLabel,
    headline,
    signals,
    nextSteps,
    checkedAtLabel: 'Live VirusTotal Analysis Completed',
  };
}

function buildMessageScanResult(
  rawMessage: string,
  assessment: MessageRiskAssessment,
  options?: {
    mode?: CheckerTab;
    inputSummary?: string;
    checkedAtLabel?: string;
  }
): DemoCheckResult {
  const normalizedLevel = assessment.risk_level?.toUpperCase() ?? 'UNKNOWN';
  const score = Number(assessment.risk_score ?? 0);

  let riskLevel: DemoRiskLevel = 'low';
  let riskLabel = `No Obvious Warning Signs (Score ${score}/100)`;
  let headline =
    'No obvious warning signs were detected. This does not guarantee that the message is safe.';

  if (normalizedLevel === 'HIGH') {
    riskLevel = 'high';
    riskLabel = `High Risk (Score ${score}/100)`;
    headline = 'High-risk scam patterns were detected in this message.';
  } else if (normalizedLevel === 'MEDIUM') {
    riskLevel = 'caution';
    riskLabel = `Medium Risk (Score ${score}/100)`;
    headline = 'Moderate scam indicators were detected in this message.';
  } else if (normalizedLevel === 'LOW') {
    riskLevel = 'low';
    riskLabel = `Low Risk (Score ${score}/100)`;
    headline = 'Minor warning signals were detected; verify before acting.';
  } else if (normalizedLevel === 'UNKNOWN') {
    riskLevel = 'caution';
    riskLabel = 'Unknown Risk';
    headline = 'Unable to complete risk assessment for this message.';
  }

  const reasons = Array.isArray(assessment.reasons) ? assessment.reasons.filter(Boolean) : [];
  const categories = Array.isArray(assessment.detected_categories)
    ? assessment.detected_categories.filter(Boolean)
    : [];
  const recommendations = Array.isArray(assessment.recommendations)
    ? assessment.recommendations.filter(Boolean)
    : [];

  const signals: string[] = [
    `Risk score: ${score}/100`,
    ...(categories.length > 0
      ? [`Matched categories: ${categories.map((c) => c.replace(/_/g, ' ')).join(', ')}`]
      : []),
    ...(reasons.length > 0
      ? reasons
      : ['No rule-based scam patterns matched in the submitted message.']),
  ];

  const nextSteps =
    recommendations.length > 0
      ? recommendations
      : ['Verify the sender independently before clicking links or sharing sensitive information.'];

  const trimmed = rawMessage.trim();
  const defaultSummary = `${trimmed.slice(0, 90)}${trimmed.length > 90 ? '...' : ''}`;

  return {
    mode: options?.mode ?? 'message',
    inputSummary: options?.inputSummary ?? defaultSummary,
    riskLevel,
    riskLabel,
    headline,
    signals,
    nextSteps,
    checkedAtLabel: options?.checkedAtLabel ?? 'Live Backend Message Analysis Completed',
  };
}

function buildEmptyOcrResult(fileName: string, backendMessage?: string): DemoCheckResult {
  return {
    mode: 'image',
    inputSummary: fileName,
    riskLevel: 'caution',
    riskLabel: 'No Readable Text Detected',
    headline: backendMessage?.trim() || 'No readable text was detected in this image.',
    signals: [
      'OCR completed, but no readable text could be extracted from the image.',
      'No risk assessment was generated because no text was found to analyse.',
    ],
    nextSteps: [
      'Upload a clearer or cropped screenshot with visible text.',
      'Ensure the image is sharp and upright, or paste the text directly in Suspicious Message.',
    ],
    checkedAtLabel: 'Live OCR Extraction Completed — No Text Detected',
  };
}

async function createPresetSampleImageFile(
  preset: 'upi-collect' | 'fake-internship'
): Promise<File> {
  const lines =
    preset === 'upi-collect'
      ? [
          'URGENT UPI REFUND ALERT',
          'Your cashback of Rs 4,999 is ready.',
          'Pay now or enter your UPI PIN immediately',
          'within 2 hours to avoid expiry:',
          'https://upi-refund-claim.example',
        ]
      : [
          'CONGRATULATIONS!',
          'You are selected for internship (work from home).',
          'Guaranteed job offer - no interview required.',
          'Pay Rs 999 registration fee and share OTP',
          'immediately to confirm your slot.',
        ];

  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Unable to generate sample screenshot in this browser.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText(lines[0], 36, 62);

  ctx.fillStyle = '#1E293B';
  ctx.font = '22px Arial, sans-serif';
  lines.slice(1).forEach((line, index) => {
    ctx.fillText(line, 36, 114 + index * 40);
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), 'image/png')
  );

  if (!blob) {
    throw new Error('Unable to encode sample screenshot image.');
  }

  const filename =
    preset === 'upi-collect'
      ? 'sample-upi-collect-trap.png'
      : 'sample-fake-internship-offer.png';

  return new File([blob], filename, { type: 'image/png' });
}

function waitForPoll(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }

    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

interface HeroSectionProps {
  activeTab: CheckerTab;
  onTabChange: (tab: CheckerTab) => void;
  urlInputRef: React.RefObject<HTMLInputElement | null>;
  messageInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const TABS: { id: CheckerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'url', label: 'Website / URL', icon: Globe },
  { id: 'message', label: 'Suspicious Message', icon: MessageSquareWarning },
  { id: 'image', label: 'Screenshot / Image', icon: FileImage },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  activeTab,
  onTabChange,
  urlInputRef,
  messageInputRef,
}) => {
  const [urlValue, setUrlValue] = useState('');
  const [messageValue, setMessageValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<'upi-collect' | 'fake-internship' | undefined>(
    undefined
  );
  const [extractedOcrText, setExtractedOcrText] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [demoResult, setDemoResult] = useState<DemoCheckResult | null>(null);
  const scanRequestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const cancelActiveScan = () => {
    scanRequestIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsChecking(false);
  };

  const handleTabSwitch = (tab: CheckerTab) => {
    cancelActiveScan();
    onTabChange(tab);
    setValidationError(null);
    setDemoResult(null);
    setExtractedOcrText(null);
  };

  const handleImageSelect = (file: File | null) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValidationError('Please select a valid JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size === 0) {
      setValidationError('The selected image file is empty.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setValidationError('Image size must not exceed 5 MB.');
      return;
    }
    cancelActiveScan();
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setValidationError(null);
    setDemoResult(null);
    setExtractedOcrText(null);
    setSelectedPreset(undefined);
    setSelectedFile(file);
    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handlePresetImage = async (preset: 'upi-collect' | 'fake-internship') => {
    try {
      cancelActiveScan();
      const sampleFile = await createPresetSampleImageFile(preset);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setValidationError(null);
      setDemoResult(null);
      setExtractedOcrText(null);
      setSelectedPreset(preset);
      setSelectedFile(sampleFile);
      setSelectedFileName(sampleFile.name);
      setPreviewUrl(URL.createObjectURL(sampleFile));
    } catch (error) {
      setValidationError(
        error instanceof Error ? error.message : 'Unable to load sample screenshot.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (activeTab === 'url') {
      const validation = validateUrlInput(urlValue);
      if (!validation.isValid) {
        setValidationError(validation.error ?? 'Please enter a valid website URL.');
        setDemoResult(null);
        return;
      }

      cancelActiveScan();
      const requestId = scanRequestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setDemoResult(null);
      setIsChecking(true);

      try {
        const submitResponse = await fetch(`${API_BASE_URL}/api/scan/url`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: validation.normalizedUrl }),
          signal: controller.signal,
        });

        const submitData = (await submitResponse.json().catch(() => null)) as ScanSubmitResponse | null;

        if (!submitResponse.ok) {
          throw new Error(
            extractApiError(
              submitData,
              `Failed to submit URL for scanning (HTTP ${submitResponse.status}).`
            )
          );
        }

        const analysisId = submitData?.analysis_id;
        if (!analysisId || submitData?.status === 'failed' || submitData?.status === 'error') {
          throw new Error(
            submitData?.message || 'Backend did not return a valid analysis ID.'
          );
        }

        for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
          if (scanRequestIdRef.current !== requestId) {
            return;
          }

          const resultResponse = await fetch(
            `${API_BASE_URL}/api/scan/result/${encodeURIComponent(analysisId)}`,
            { signal: controller.signal }
          );

          const resultData = (await resultResponse.json().catch(() => null)) as ScanResultResponse | null;

          if (!resultResponse.ok) {
            throw new Error(
              extractApiError(
                resultData,
                `Failed to fetch scan results (HTTP ${resultResponse.status}).`
              )
            );
          }

          const scanStatus = resultData?.status?.toLowerCase();

          if (scanStatus === 'failed' || scanStatus === 'error') {
            throw new Error(
              resultData?.message || 'VirusTotal analysis failed for this URL.'
            );
          }

          if (scanStatus === 'completed') {
            if (!resultData?.stats) {
              throw new Error('Completed scan response is missing detection statistics.');
            }

            const stats: ScanStats = {
              malicious: Number(resultData.stats.malicious ?? 0),
              suspicious: Number(resultData.stats.suspicious ?? 0),
              harmless: Number(resultData.stats.harmless ?? 0),
              undetected: Number(resultData.stats.undetected ?? 0),
            };

            if (scanRequestIdRef.current === requestId) {
              setDemoResult(
                buildUrlScanResult(validation.normalizedUrl, stats, resultData.results)
              );
              setIsChecking(false);
            }
            return;
          }

          if (attempt < MAX_POLL_ATTEMPTS - 1) {
            await waitForPoll(POLL_INTERVAL_MS, controller.signal);
          }
        }

        throw new Error(
          'The VirusTotal analysis is still pending. Please wait a few seconds and try again.'
        );
      } catch (error) {
        if (
          scanRequestIdRef.current !== requestId ||
          (error instanceof DOMException && error.name === 'AbortError')
        ) {
          return;
        }

        setDemoResult(null);
        setValidationError(
          error instanceof Error
            ? error.message
            : 'Unable to complete the URL scan. Please ensure the backend server is running.'
        );
        setIsChecking(false);
      }
      return;
    }

    if (activeTab === 'message') {
      if (messageValue.trim().length < 10) {
        setValidationError(
          'Please paste a suspicious SMS, WhatsApp, or email message (at least 10 characters).'
        );
        setDemoResult(null);
        return;
      }

      cancelActiveScan();
      const requestId = scanRequestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setDemoResult(null);
      setIsChecking(true);

      try {
        const response = await fetch(`${API_BASE_URL}/api/scan/message`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: messageValue }),
          signal: controller.signal,
        });

        const data = (await response.json().catch(() => null)) as MessageScanResponse | null;

        if (!response.ok) {
          throw new Error(
            extractApiError(
              data,
              `Failed to scan message (HTTP ${response.status}).`
            )
          );
        }

        if (!data?.risk_assessment) {
          throw new Error('Backend response is missing the risk assessment.');
        }

        if (scanRequestIdRef.current === requestId) {
          setDemoResult(buildMessageScanResult(messageValue, data.risk_assessment));
          setIsChecking(false);
        }
      } catch (error) {
        if (
          scanRequestIdRef.current !== requestId ||
          (error instanceof DOMException && error.name === 'AbortError')
        ) {
          return;
        }

        setDemoResult(null);
        setValidationError(
          error instanceof Error
            ? error.message
            : 'Unable to complete the message scan. Please ensure the backend server is running.'
        );
        setIsChecking(false);
      }
      return;
    }

    // Screenshot / Image tab
    if (!selectedFile) {
      setValidationError(
        'Please upload a JPEG, PNG, or WEBP screenshot or select a sample screenshot below.'
      );
      setDemoResult(null);
      setExtractedOcrText(null);
      return;
    }

    cancelActiveScan();
    const requestId = scanRequestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setDemoResult(null);
    setExtractedOcrText(null);
    setIsChecking(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const ocrResponse = await fetch(`${API_BASE_URL}/api/scan/image`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const ocrData = (await ocrResponse.json().catch(() => null)) as ImageScanResponse | null;

      if (!ocrResponse.ok) {
        throw new Error(
          extractApiError(
            ocrData,
            `Failed to extract text from image (HTTP ${ocrResponse.status}).`
          )
        );
      }

      const extractedText = (ocrData?.extracted_text ?? '').trim();
      const displayFileName = ocrData?.filename || selectedFile.name;

      if (!extractedText) {
        if (scanRequestIdRef.current === requestId) {
          setExtractedOcrText('');
          setDemoResult(buildEmptyOcrResult(displayFileName, ocrData?.message));
          setIsChecking(false);
        }
        return;
      }

      const messageResponse = await fetch(`${API_BASE_URL}/api/scan/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: extractedText }),
        signal: controller.signal,
      });

      const messageData = (await messageResponse.json().catch(() => null)) as MessageScanResponse | null;

      if (!messageResponse.ok) {
        throw new Error(
          extractApiError(
            messageData,
            `Extracted text, but message analysis failed (HTTP ${messageResponse.status}).`
          )
        );
      }

      if (!messageData?.risk_assessment) {
        throw new Error('Backend response is missing the risk assessment for extracted text.');
      }

      if (scanRequestIdRef.current === requestId) {
        setExtractedOcrText(extractedText);
        setDemoResult(
          buildMessageScanResult(extractedText, messageData.risk_assessment, {
            mode: 'image',
            inputSummary: displayFileName,
            checkedAtLabel: 'Live OCR & Backend Message Analysis Completed',
          })
        );
        setIsChecking(false);
      }
    } catch (error) {
      if (
        scanRequestIdRef.current !== requestId ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      setDemoResult(null);
      setExtractedOcrText(null);
      setValidationError(
        error instanceof Error
          ? error.message
          : 'Unable to complete the image scan. Please ensure the backend server is running.'
      );
      setIsChecking(false);
    }
  };

  const handleReset = () => {
    cancelActiveScan();
    setValidationError(null);
    setDemoResult(null);
    setExtractedOcrText(null);
    if (activeTab === 'url') setUrlValue('');
    if (activeTab === 'message') setMessageValue('');
    if (activeTab === 'image') {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setSelectedFile(null);
      setSelectedFileName(null);
      setSelectedPreset(undefined);
      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      <HeroVisual />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top status chip */}
        <div className="mb-6 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#39C6E8]/25 bg-[#101827]/80 px-3.5 py-1.5 text-xs font-medium text-[#39C6E8] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#39C6E8] shadow-[0_0_10px_#39C6E8]" />
            <span>India-Focused Digital Safety Platform · Interactive Demo Preview</span>
          </div>
        </div>

        {/* Hero Heading & Tagline */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F2F4F7] sm:text-5xl lg:text-[3.45rem] lg:leading-[1.1]">
            Before You Click, Know What You&apos;re Trusting.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
            {BRAND_TAGLINE}
          </p>
        </div>

        {/* Central Checking Console */}
        <div
          id="checker"
          className="glass-panel relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-3xl p-4 sm:p-7"
        >
          {/* Subtle holographic top scan shimmer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#39C6E8]/60 to-transparent"
          />

          {/* Three selectable options */}
          <div
            role="tablist"
            aria-label="Choose what to check"
            className="grid grid-cols-1 gap-2 rounded-2xl border border-[#F2F4F7]/8 bg-[#080A0F]/80 p-1.5 sm:grid-cols-3"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => handleTabSwitch(tab.id)}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isSelected
                      ? 'border border-[#39C6E8]/40 bg-gradient-to-b from-[#39C6E8]/18 to-[#2875C7]/15 text-[#F2F4F7] shadow-[0_0_20px_rgba(57,198,232,0.16)]'
                      : 'border border-transparent text-[#94A3B8] hover:bg-[#101827]/70 hover:text-[#F2F4F7]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isSelected ? 'text-[#39C6E8]' : 'text-[#94A3B8]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Checker Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-5">
            {activeTab === 'url' && (
              <div>
                <label htmlFor="url-checker-input" className="sr-only">
                  Website URL to check
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Globe
                      className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#39C6E8]/80"
                      aria-hidden="true"
                    />
                    <input
                      ref={urlInputRef}
                      id="url-checker-input"
                      type="url"
                      inputMode="url"
                      value={urlValue}
                      onChange={(e) => {
                        setUrlValue(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder="Paste a website URL to check its safety..."
                      className="w-full rounded-2xl border border-[#39C6E8]/25 bg-[#080A0F]/90 py-4 pr-4 pl-12 text-base text-[#F2F4F7] placeholder-[#64748B] shadow-inner transition-colors focus:border-[#39C6E8] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isChecking}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-7 py-4 text-base font-semibold text-[#080A0F] shadow-[0_0_28px_rgba(57,198,232,0.42)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_38px_rgba(57,198,232,0.62)] disabled:cursor-wait disabled:opacity-75"
                  >
                    <ScanSearch className="h-5 w-5" aria-hidden="true" />
                    <span>{isChecking ? 'Checking...' : 'Check Now'}</span>
                  </button>
                </div>

                {/* Quick demo URL pills */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#94A3B8]">Try demo sample:</span>
                  {URL_SAMPLES.map((sample) => (
                    <button
                      key={sample.value}
                      type="button"
                      onClick={() => {
                        setUrlValue(sample.value);
                        setValidationError(null);
                      }}
                      className="cursor-pointer rounded-lg border border-[#F2F4F7]/10 bg-[#101827]/75 px-2.5 py-1 text-xs text-[#CBD5E1] transition-colors hover:border-[#39C6E8]/40 hover:text-[#39C6E8]"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'message' && (
              <div>
                <label htmlFor="message-checker-input" className="sr-only">
                  Suspicious message text
                </label>
                <textarea
                  ref={messageInputRef}
                  id="message-checker-input"
                  rows={4}
                  value={messageValue}
                  onChange={(e) => {
                    setMessageValue(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Paste a suspicious SMS, WhatsApp, Telegram, or email message to inspect common scam patterns..."
                  className="w-full rounded-2xl border border-[#39C6E8]/25 bg-[#080A0F]/90 p-4 text-sm leading-relaxed text-[#F2F4F7] placeholder-[#64748B] shadow-inner transition-colors focus:border-[#39C6E8] focus:outline-none sm:text-base"
                />
                <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#94A3B8]">Samples:</span>
                    {MESSAGE_SAMPLES.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => {
                          setMessageValue(sample.value);
                          setValidationError(null);
                        }}
                        className="cursor-pointer rounded-lg border border-[#F2F4F7]/10 bg-[#101827]/75 px-2.5 py-1 text-xs text-[#CBD5E1] transition-colors hover:border-[#39C6E8]/40 hover:text-[#39C6E8]"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={isChecking}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-7 py-3.5 text-base font-semibold text-[#080A0F] shadow-[0_0_28px_rgba(57,198,232,0.42)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_38px_rgba(57,198,232,0.62)] disabled:cursor-wait disabled:opacity-75"
                  >
                    <ScanSearch className="h-5 w-5" aria-hidden="true" />
                    <span>{isChecking ? 'Checking...' : 'Check Now'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'image' && (
              <div>
                <div className="rounded-2xl border border-dashed border-[#39C6E8]/35 bg-[#080A0F]/80 p-5 text-center transition-colors hover:border-[#39C6E8]/60">
                  <input
                    ref={imageInputRef}
                    id="screenshot-upload-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageSelect(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />

                  {previewUrl ? (
                    <div className="flex flex-col items-center gap-3 sm:flex-row sm:text-left">
                      <img
                        src={previewUrl}
                        alt="Uploaded screenshot preview"
                        className="h-24 w-32 rounded-xl border border-[#39C6E8]/30 object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-[#F2F4F7]">
                          {selectedFileName}
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          Ready for live OCR text extraction and scam analysis (max 5 MB).
                        </p>
                        <label
                          htmlFor="screenshot-upload-input"
                          className="mt-2 inline-block cursor-pointer text-xs font-medium text-[#39C6E8] hover:underline"
                        >
                          Choose a different screenshot
                        </label>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="screenshot-upload-input"
                      className="flex cursor-pointer flex-col items-center gap-2 py-2"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#39C6E8]/30 bg-[#101827] text-[#39C6E8]">
                        <Upload className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="text-sm font-medium text-[#F2F4F7]">
                        {selectedFileName
                          ? `Selected image: ${selectedFileName}`
                          : 'Click to select a payment, message, or offer screenshot'}
                      </p>
                      <p className="text-xs text-[#94A3B8]">
                        PNG, JPG, or WEBP · Up to 5 MB · Scanned via FastAPI OCR &amp; Message Scanner
                      </p>
                    </label>
                  )}
                </div>

                <div className="mt-3.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#94A3B8]">Sample images:</span>
                    <button
                      type="button"
                      onClick={() => void handlePresetImage('upi-collect')}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                        selectedPreset === 'upi-collect'
                          ? 'border-[#39C6E8]/50 bg-[#39C6E8]/15 text-[#39C6E8]'
                          : 'border-[#F2F4F7]/10 bg-[#101827]/75 text-[#CBD5E1] hover:border-[#39C6E8]/40'
                      }`}
                    >
                      UPI Collect Trap
                    </button>
                    <button
                      type="button"
                      onClick={() => void handlePresetImage('fake-internship')}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                        selectedPreset === 'fake-internship'
                          ? 'border-[#39C6E8]/50 bg-[#39C6E8]/15 text-[#39C6E8]'
                          : 'border-[#F2F4F7]/10 bg-[#101827]/75 text-[#CBD5E1] hover:border-[#39C6E8]/40'
                      }`}
                    >
                      Fake Internship Letter
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isChecking}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-7 py-3.5 text-base font-semibold text-[#080A0F] shadow-[0_0_28px_rgba(57,198,232,0.42)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_38px_rgba(57,198,232,0.62)] disabled:cursor-wait disabled:opacity-75"
                  >
                    <ScanSearch className="h-5 w-5" aria-hidden="true" />
                    <span>{isChecking ? 'Checking...' : 'Check Now'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Validation Error */}
            {validationError && (
              <div
                role="alert"
                className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#8D2635]/70 bg-[#8D2635]/20 px-3.5 py-2.5 text-sm text-[#F2F4F7]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F2F4F7]"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            )}
          </form>

          {/* Privacy note below input */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F4F7]/8 pt-3.5 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#39C6E8]" aria-hidden="true" />
              <span>{HERO_PRIVACY_NOTE}</span>
            </span>
            <span className="font-mono text-[11px] text-[#64748B]">
              {activeTab === 'url'
                ? 'LIVE URL SCAN · VIRUSTOTAL API'
                : activeTab === 'message'
                  ? 'LIVE MESSAGE SCAN · FASTAPI BACKEND'
                  : 'LIVE IMAGE OCR + SCAM SCAN · FASTAPI BACKEND'}
            </span>
          </div>

          {/* Clearly Labelled Result */}
          {demoResult && (
            <div
              aria-live="polite"
              className={`mt-5 rounded-2xl border p-5 transition-all ${
                demoResult.riskLevel === 'high'
                  ? 'border-[#8D2635]/80 bg-[#8D2635]/14'
                  : demoResult.riskLevel === 'caution'
                    ? 'border-[#2875C7]/55 bg-[#2875C7]/12'
                    : 'border-[#39C6E8]/40 bg-[#39C6E8]/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F2F4F7]/20 bg-[#080A0F]/80 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#39C6E8]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      Scan Result
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        demoResult.riskLevel === 'high'
                          ? 'bg-[#8D2635] text-[#F2F4F7]'
                          : demoResult.riskLevel === 'caution'
                            ? 'bg-[#2875C7]/35 text-[#F2F4F7]'
                            : 'bg-[#39C6E8]/20 text-[#39C6E8]'
                      }`}
                    >
                      {demoResult.riskLevel === 'high' ? (
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : demoResult.riskLevel === 'caution' ? (
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {demoResult.riskLabel}
                    </span>
                  </div>
                  <h2 className="font-display pt-1 text-base font-semibold text-[#F2F4F7] sm:text-lg">
                    {demoResult.headline}
                  </h2>
                  <p className="break-all font-mono text-xs text-[#94A3B8]">
                    Checked input: {demoResult.inputSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F2F4F7]/15 bg-[#080A0F]/70 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#39C6E8]/40 hover:text-[#F2F4F7]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              {demoResult.mode === 'image' && extractedOcrText !== null && (
                <div className="mt-4 rounded-xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]">
                    Extracted OCR Text
                  </p>
                  {extractedOcrText ? (
                    <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#CBD5E1]">
                      {extractedOcrText}
                    </pre>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                      No readable text was detected in this image.
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]">
                    Detection Signals
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {demoResult.signals.map((sig) => (
                      <li key={sig} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#39C6E8]" />
                        <span>{sig}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]">
                    Recommended Next Steps
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {demoResult.nextSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2875C7]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#94A3B8]">
                {demoResult.checkedAtLabel}.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
