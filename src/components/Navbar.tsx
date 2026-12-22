import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { CheckerTab } from '../types/checker';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onSelectChecker: (tab: CheckerTab, focusInput?: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSelectChecker }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCheckerNav = (tab: CheckerTab, focusInput = false) => {
    setMobileOpen(false);
    onSelectChecker(tab, focusInput);
  };

  const navLinkClass =
    'rounded-lg px-3 py-1.5 text-sm font-medium text-[#CBD5E1] transition-colors duration-200 hover:bg-[#39C6E8]/10 hover:text-[#F2F4F7] cursor-pointer';

  return (
    <header className="fixed inset-x-0 top-3.5 z-50 px-3 sm:px-6">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-[#39C6E8]/20 bg-[#101827]/78 px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:px-5"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('home');
          }}
          className="rounded-lg focus-visible:outline-none"
          aria-label="VerifyBeforeClick Home"
        >
          <BrandLogo />
        </a>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 lg:flex">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className={navLinkClass}
          >
            Home
          </a>
          <button
            type="button"
            onClick={() => handleCheckerNav('url', true)}
            className={navLinkClass}
          >
            Website Checker
          </button>
          <button
            type="button"
            onClick={() => handleCheckerNav('message', true)}
            className={navLinkClass}
          >
            Message Checker
          </button>
          <button
            type="button"
            onClick={() => handleCheckerNav('image', false)}
            className={navLinkClass}
          >
            Image Checker
          </button>
        </div>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleCheckerNav('url', true)}
            className="hidden cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-4 py-2 text-sm font-semibold text-[#080A0F] shadow-[0_0_24px_rgba(57,198,232,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_32px_rgba(57,198,232,0.52)] sm:inline-flex"
          >
            <span>Check a Link</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#F2F4F7]/12 bg-[#080A0F]/60 text-[#F2F4F7] transition-colors hover:border-[#39C6E8]/40 lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-[#39C6E8]/20 bg-[#101827]/95 p-4 shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#F2F4F7] hover:bg-[#39C6E8]/10"
            >
              Home
            </a>
            <button
              type="button"
              onClick={() => handleCheckerNav('url', true)}
              className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#F2F4F7] hover:bg-[#39C6E8]/10"
            >
              Website Checker
            </button>
            <button
              type="button"
              onClick={() => handleCheckerNav('message', true)}
              className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#F2F4F7] hover:bg-[#39C6E8]/10"
            >
              Message Checker
            </button>
            <button
              type="button"
              onClick={() => handleCheckerNav('image', false)}
              className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#F2F4F7] hover:bg-[#39C6E8]/10"
            >
              Image Checker
            </button>
            <button
              type="button"
              onClick={() => handleCheckerNav('url', true)}
              className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-4 py-2.5 text-sm font-semibold text-[#080A0F] shadow-[0_0_24px_rgba(57,198,232,0.3)]"
            >
              <span>Check a Link</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
