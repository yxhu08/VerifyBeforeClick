import React from 'react';
import { BookOpen, CheckCircle2, Shield } from 'lucide-react';
import { SAFETY_TIPS } from '../data/platformData';

interface SafetyEducationSectionProps {
  onOpenGuides: () => void;
}

export const SafetyEducationSection: React.FC<SafetyEducationSectionProps> = ({
  onOpenGuides,
}) => {
  return (
    <section
      id="learn"
      aria-labelledby="education-heading"
      className="relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#2875C7]/20 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#39C6E8]/25 bg-[#080A0F]/80 px-3 py-1 text-xs font-medium text-[#39C6E8]">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Digital Safety Education</span>
              </div>

              <h2
                id="education-heading"
                className="font-display mt-4 text-3xl font-bold tracking-tight text-[#F2F4F7] sm:text-4xl"
              >
                Think Before You Trust.
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                Technology helps surface warning signs, but everyday awareness is your strongest defence. Learn the four habits that stop most online scams before money or data leaves your hands.
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onOpenGuides}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#39C6E8] to-[#2875C7] px-6 py-3.5 text-sm font-semibold text-[#080A0F] shadow-[0_0_26px_rgba(57,198,232,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_36px_rgba(57,198,232,0.52)]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Explore Safety Guides</span>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {SAFETY_TIPS.map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-2xl border border-[#F2F4F7]/10 bg-[#080A0F]/75 p-5 transition-colors hover:border-[#39C6E8]/35"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#39C6E8]"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-base font-semibold text-[#F2F4F7]">
                      {tip.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                    {tip.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
