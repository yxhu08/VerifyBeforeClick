import React from 'react';
import { Activity, Database, Globe2, Shield } from 'lucide-react';
import { DEMO_STATISTICS } from '../data/platformData';

const STAT_ICONS = [Globe2, Shield, Activity];

export const TrustStatsSection: React.FC = () => {
  return (
    <section
      aria-labelledby="trust-stats-heading"
      className="relative py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#39C6E8]">
              Telemetry Overview
            </p>
            <h2
              id="trust-stats-heading"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2F4F7] sm:text-4xl"
            >
              Stay One Step Ahead of Online Scams
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#39C6E8]/20 bg-[#101827]/75 px-3 py-1.5 text-xs text-[#94A3B8]">
            <Database className="h-3.5 w-3.5 text-[#39C6E8]" aria-hidden="true" />
            <span>Demo placeholders — ready for live API metrics</span>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {DEMO_STATISTICS.map((stat, idx) => {
            const Icon = STAT_ICONS[idx % STAT_ICONS.length];
            return (
              <div
                key={stat.id}
                className="glass-card group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full bg-[#39C6E8]/10 blur-2xl transition-opacity group-hover:opacity-100"
                />

                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#39C6E8]/25 bg-[#080A0F]/80 text-[#39C6E8]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-[#39C6E8]/30 bg-[#39C6E8]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#39C6E8]">
                    {stat.badge}
                  </span>
                </div>

                <div className="mt-6 flex items-baseline gap-2.5">
                  <span className="font-display text-3xl font-bold tracking-tight text-[#F2F4F7]">
                    {stat.placeholderValue}
                  </span>
                  <span className="font-mono text-xs text-[#64748B]">[Live feed pending]</span>
                </div>

                <h3 className="mt-1.5 text-base font-semibold text-[#F2F4F7]">
                  {stat.label} — {stat.badge}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
