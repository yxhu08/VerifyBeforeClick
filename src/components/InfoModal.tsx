import React, { useEffect } from 'react';
import { BookOpen, CheckCircle2, Mail, PhoneCall, Shield, X } from 'lucide-react';
import {
  BRAND_NAME,
  FOOTER_DISCLAIMER,
  SAFETY_GUIDES,
} from '../data/platformData';
import type { ModalTopic } from '../types/checker';

interface InfoModalProps {
  topic: ModalTopic;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ topic, onClose }) => {
  useEffect(() => {
    if (!topic) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  const titleMap: Record<Exclude<ModalTopic, null>, string> = {
    guides: `${BRAND_NAME} Safety Guides`,
    contact: `Contact ${BRAND_NAME}`,
    privacy: 'Privacy Policy (Preview)',
    terms: 'Terms of Use (Preview)',
    disclaimer: 'Platform Disclaimer',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A0F]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F2F4F7]/10 pb-4">
          <div className="flex items-center gap-2.5">
            {topic === 'guides' ? (
              <BookOpen className="h-5 w-5 text-[#39C6E8]" aria-hidden="true" />
            ) : (
              <Shield className="h-5 w-5 text-[#39C6E8]" aria-hidden="true" />
            )}
            <h2
              id="modal-title"
              className="font-display text-xl font-bold text-[#F2F4F7]"
            >
              {titleMap[topic]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#F2F4F7]/12 bg-[#080A0F]/70 text-[#CBD5E1] transition-colors hover:border-[#39C6E8]/40 hover:text-[#F2F4F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#CBD5E1]">
          {topic === 'guides' && (
            <>
              <p className="text-[#94A3B8]">
                Practical checklists tailored for Indian internet users. Share these habits with friends and family to reduce everyday scam risks.
              </p>

              <div className="space-y-4">
                {SAFETY_GUIDES.map((guide) => (
                  <div
                    key={guide.id}
                    className="rounded-2xl border border-[#F2F4F7]/10 bg-[#080A0F]/75 p-4 sm:p-5"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#39C6E8]">
                      {guide.audience}
                    </span>
                    <h3 className="font-display mt-1 text-base font-semibold text-[#F2F4F7]">
                      {guide.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#94A3B8]">{guide.summary}</p>
                    <ul className="mt-3 space-y-2">
                      {guide.checklist.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs sm:text-sm">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#39C6E8]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#39C6E8]/30 bg-[#39C6E8]/10 p-4">
                <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-[#39C6E8]" aria-hidden="true" />
                <div className="text-xs sm:text-sm">
                  <p className="font-semibold text-[#F2F4F7]">
                    India Cyber Fraud Emergency Helpline: 1930
                  </p>
                  <p className="mt-1 text-[#CBD5E1]">
                    If you have already lost money or shared banking details, dial <strong>1930</strong> immediately or file a report at <strong>cybercrime.gov.in</strong>.
                  </p>
                </div>
              </div>
            </>
          )}

          {topic === 'contact' && (
            <div className="space-y-4">
              <p>
                Have feedback on {BRAND_NAME}, suggestions for new scam awareness guides, or partnership inquiries?
              </p>
              <div className="rounded-2xl border border-[#F2F4F7]/10 bg-[#080A0F]/75 p-4">
                <div className="flex items-center gap-2.5 text-[#F2F4F7]">
                  <Mail className="h-4 w-4 text-[#39C6E8]" aria-hidden="true" />
                  <span className="font-medium">support@verifybeforeclick.example</span>
                </div>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  Note: This is a frontend preview contact placeholder. For active cyber fraud emergencies in India, please dial 1930 or visit cybercrime.gov.in directly.
                </p>
              </div>
            </div>
          )}

          {topic === 'privacy' && (
            <div className="space-y-3">
              <p>
                In this frontend preview of {BRAND_NAME}, all URL checks, pasted messages, and selected screenshot previews remain strictly inside your browser session.
              </p>
              <p className="text-[#94A3B8]">
                No data is transmitted to external servers, stored in a database, or shared with third parties. When backend verification is introduced in future releases, a full data-retention and consent policy will govern submitted checks.
              </p>
            </div>
          )}

          {topic === 'terms' && (
            <div className="space-y-3">
              <p>
                {BRAND_NAME} is provided as an educational and informational risk-awareness interface. By using this preview, you acknowledge that all check outputs shown are simulated demonstrations.
              </p>
              <p className="text-[#94A3B8]">
                Users remain responsible for verifying financial transactions, job offers, and official websites through trusted institutional channels before taking action.
              </p>
            </div>
          )}

          {topic === 'disclaimer' && (
            <div className="space-y-3">
              <p className="rounded-2xl border border-[#39C6E8]/25 bg-[#080A0F]/75 p-4 text-[#F2F4F7]">
                {FOOTER_DISCLAIMER}
              </p>
              <p className="text-[#94A3B8]">
                The current build demonstrates the user experience and interface for {BRAND_NAME} and does not execute live AI classification or external threat lookups.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
