import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  Check,
  FileImage,
  Globe,
  MessageSquareWarning,
  ShieldAlert,
} from 'lucide-react';
import { INDIAN_SCAM_SCENARIOS, PLATFORM_FEATURES } from '../data/platformData';
import type { CheckerTab } from '../types/checker';

interface FeaturesSectionProps {
  onSelectChecker: (tab: CheckerTab, focusInput?: boolean) => void;
}

const FEATURE_ICONS = {
  globe: Globe,
  message: MessageSquareWarning,
  image: FileImage,
  shieldAlert: ShieldAlert,
};

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  onSelectChecker,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    INDIAN_SCAM_SCENARIOS[0].id
  );

  const activeScenario =
    INDIAN_SCAM_SCENARIOS.find((item) => item.id === selectedScenarioId) ??
    INDIAN_SCAM_SCENARIOS[0];

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#39C6E8]">
            Core Capabilities
          </p>
          <h2
            id="features-heading"
            className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2F4F7] sm:text-4xl"
          >
            Built to Spot Everyday Digital Threats
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            From suspicious website links to viral forwarded messages, VerifyBeforeClick brings clarity before you share money or personal information.
          </p>
        </div>

        {/* Four Feature Cards */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PLATFORM_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.iconName];
            return (
              <div
                key={feature.id}
                className="glass-card group flex flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#39C6E8]/25 bg-[#080A0F]/85 text-[#39C6E8]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-lg border border-[#F2F4F7]/10 bg-[#080A0F]/65 px-2.5 py-1 font-mono text-[11px] text-[#94A3B8]">
                      {feature.subtitle}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-xl font-semibold text-[#F2F4F7]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {feature.description}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {feature.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#94A3B8]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#39C6E8]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {feature.targetTab && (
                  <div className="mt-6 pt-4 border-t border-[#F2F4F7]/8">
                    <button
                      type="button"
                      onClick={() => onSelectChecker(feature.targetTab!, true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#39C6E8] transition-colors hover:text-[#F2F4F7]"
                    >
                      <span>Open {feature.title}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Indian Scam Scenarios Interactive Spotlight */}
        <div className="glass-panel mt-10 overflow-hidden rounded-3xl p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F7]/10 pb-5 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8D2635]/60 bg-[#8D2635]/20 px-3 py-1 text-xs font-medium text-[#F2F4F7]">
                <AlertOctagon className="h-3.5 w-3.5 text-[#F2F4F7]" aria-hidden="true" />
                Common Indian Scam Scenarios
              </span>
              <h3 className="font-display mt-3 text-xl font-semibold text-[#F2F4F7] sm:text-2xl">
                Recognize How Fraudsters Target Everyday Users
              </h3>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              Select a scenario below to inspect common hooks and red flags seen across India.
            </p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Scenario selector buttons */}
            <div className="grid gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {INDIAN_SCAM_SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#39C6E8]/45 bg-[#39C6E8]/12 text-[#F2F4F7] shadow-[0_0_18px_rgba(57,198,232,0.12)]'
                        : 'border-[#F2F4F7]/8 bg-[#080A0F]/60 text-[#CBD5E1] hover:border-[#39C6E8]/25 hover:bg-[#101827]/70'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{scenario.title}</p>
                      <p className="text-xs text-[#94A3B8]">{scenario.category}</p>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? 'bg-[#39C6E8]' : 'bg-[#64748B]/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Scenario Breakdown */}
            <div className="rounded-2xl border border-[#F2F4F7]/10 bg-[#080A0F]/75 p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[#39C6E8]">
                  {activeScenario.category}
                </span>
                <span className="rounded-md bg-[#8D2635]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#F2F4F7]">
                  Threat Pattern Awareness
                </span>
              </div>

              <h4 className="font-display mt-3 text-xl font-semibold text-[#F2F4F7]">
                {activeScenario.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                {activeScenario.summary}
              </p>

              <div className="mt-4 rounded-xl border border-[#8D2635]/45 bg-[#8D2635]/12 p-3.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#F2F4F7]/80">
                  Typical Bait Hook
                </p>
                <p className="mt-1 text-sm italic text-[#F2F4F7]">
                  &ldquo;{activeScenario.exampleHook}&rdquo;
                </p>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Key Warning Signs
                </p>
                <ul className="mt-2.5 space-y-2">
                  {activeScenario.redFlags.map((flag) => (
                    <li
                      key={flag}
                      className="flex items-start gap-2.5 text-sm text-[#CBD5E1]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8D2635]" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
