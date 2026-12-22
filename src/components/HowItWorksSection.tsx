import React from 'react';
import { ArrowRight, Radar, ShieldCheck, Upload } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/platformData';

const ICON_MAP = {
  upload: Upload,
  radar: Radar,
  shieldCheck: ShieldCheck,
};

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#39C6E8]">
            Three-Step Verification Flow
          </p>
          <h2
            id="how-it-works-heading"
            className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2F4F7] sm:text-4xl"
          >
            How It Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            Designed so anyone can pause, inspect warning signs, and make a confident decision in seconds.
          </p>
        </div>

        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const Icon = ICON_MAP[step.iconName];
            return (
              <div
                key={step.stepNumber}
                className="glass-card group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 sm:p-7"
              >
                {/* Subtle animated scan line on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 -translate-y-full bg-gradient-to-b from-transparent via-[#39C6E8]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:animate-scan-sweep group-hover:opacity-100"
                />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#39C6E8]/30 bg-gradient-to-br from-[#39C6E8]/15 to-[#2875C7]/15 text-[#39C6E8] shadow-[0_0_20px_rgba(57,198,232,0.12)] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold tracking-widest text-[#39C6E8]/80">
                      STEP {step.stepNumber}
                    </span>
                  </div>

                  <h3 className="font-display mt-6 text-xl font-semibold text-[#F2F4F7]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                    {step.description}
                  </p>
                </div>

                {index < HOW_IT_WORKS_STEPS.length - 1 && (
                  <div className="mt-6 hidden items-center gap-2 text-xs font-medium text-[#64748B] md:flex">
                    <span className="h-px flex-1 bg-gradient-to-r from-[#39C6E8]/35 to-transparent" />
                    <ArrowRight className="h-3.5 w-3.5 text-[#39C6E8]/60" aria-hidden="true" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
