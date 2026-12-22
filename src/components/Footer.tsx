import React from 'react';
import { AlertCircle } from 'lucide-react';
import { BRAND_NAME, BRAND_TAGLINE, FOOTER_DISCLAIMER } from '../data/platformData';
import type { ModalTopic } from '../types/checker';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenModal: (topic: Exclude<ModalTopic, null>) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenModal }) => {
  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="border-t border-[#F2F4F7]/10 bg-[#080A0F] pt-12 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <BrandLogo />
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              {BRAND_TAGLINE}
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#CBD5E1]"
          >
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToAbout();
              }}
              className="transition-colors hover:text-[#39C6E8]"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="cursor-pointer transition-colors hover:text-[#39C6E8]"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('privacy')}
              className="cursor-pointer transition-colors hover:text-[#39C6E8]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('terms')}
              className="cursor-pointer transition-colors hover:text-[#39C6E8]"
            >
              Terms of Use
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('disclaimer')}
              className="cursor-pointer transition-colors hover:text-[#39C6E8]"
            >
              Disclaimer
            </button>
          </nav>
        </div>

        {/* Required Disclaimer */}
        <div className="mt-8 rounded-2xl border border-[#F2F4F7]/10 bg-[#101827]/60 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#39C6E8]"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
              <strong className="font-semibold text-[#F2F4F7]">Disclaimer: </strong>
              {FOOTER_DISCLAIMER}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[#F2F4F7]/8 pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</span>
          <span>India Digital Safety Initiative · Frontend Interface Preview</span>
        </div>
      </div>
    </footer>
  );
};
