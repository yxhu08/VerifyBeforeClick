import React from 'react';
import { Eye, HeartHandshake, LockKeyhole } from 'lucide-react';
import { BRAND_NAME } from '../data/platformData';

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 rounded-3xl border border-[#F2F4F7]/8 bg-[#101827]/45 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#39C6E8]">
              About {BRAND_NAME}
            </p>
            <h2
              id="about-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2F4F7] sm:text-3xl"
            >
              Practical Cyber Safety Built for Everyday India
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              {BRAND_NAME} is an India-focused digital safety initiative designed to help students, job seekers, families, and small businesses pause before clicking unfamiliar links, replying to suspicious messages, or approving questionable payment requests.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              Instead of overwhelming people with technical jargon, we translate risk indicators into clear, human-readable explanations and actionable safety guidance.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-4">
              <Eye className="mt-0.5 h-5 w-5 shrink-0 text-[#39C6E8]" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-[#F2F4F7]">Clarity Over Jargon</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  Plain explanations of why a link or message looks risky, so anyone can understand.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-4">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-[#39C6E8]" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-[#F2F4F7]">India-Specific Context</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  Focused on local threats including UPI collect traps, fake internship fees, KYC alerts, and courier scams.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#F2F4F7]/8 bg-[#080A0F]/65 p-4">
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-[#39C6E8]" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-[#F2F4F7]">Privacy-First Approach</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  This frontend preview runs locally in your browser without collecting personal credentials or uploaded screenshots.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
