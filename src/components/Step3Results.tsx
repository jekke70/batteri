import React, {useState} from 'react';
import {
  Check,
  ClipboardCopy,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  BatteryCalculationResult,
  BatterySetupState,
  GasWaterResult,
  GasWaterState,
} from '../types';
import {buildShareSummaryText, formatIntSv, formatSv} from '../utils/calculations';

interface Step3ResultsProps {
  batteryState: BatterySetupState;
  result: BatteryCalculationResult;
  gasWaterState: GasWaterState;
  gasWaterResult: GasWaterResult;
  onJumpToGasWater: () => void;
}

export const Step3Results: React.FC<Step3ResultsProps> = ({
  batteryState,
  result,
  gasWaterState,
  gasWaterResult,
  onJumpToGasWater,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyResult = async () => {
    const text = buildShareSummaryText(batteryState, result, gasWaterState, gasWaterResult);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback copy method for restricted iframes
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const heroStyles = {
    great: {
      container: 'bg-[#1F4E3D] text-white border-[#173C2E]',
      subtext: 'text-[#C8E4D6]',
      statusBadge: 'bg-white/15 text-[#E8F7EE]',
      statusLabel: result.isSelfSufficient ? 'Självförsörjande' : 'Trygg fricamping-marginal',
    },
    moderate: {
      container: 'bg-[#FEF6E6] text-[#3F2305] border-[#EAC98C]',
      subtext: 'text-[#7A4B16]',
      statusBadge: 'bg-[#B45309]/12 text-[#8F4206]',
      statusLabel: 'Lagom för helg & korttur',
    },
    low: {
      container: 'bg-[#FDF1EE] text-[#46130C] border-[#EAB8AD]',
      subtext: 'text-[#872E22]',
      statusBadge: 'bg-[#B91C1C]/12 text-[#991B1B]',
      statusLabel: 'Kort tid — överväg spartips nedan',
    },
  }[result.statusLevel];

  const netPositive = result.netWhPerDay >= 0;

  return (
    <section
      aria-labelledby="step-3-heading"
      className="space-y-4 rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Top Hero Banner */}
      <div className={`rounded-2xl border p-5 transition-colors ${heroStyles.container}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`text-xs font-semibold ${heroStyles.subtext}`}>
            Steg 3 · Ditt fricamping-resultat
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${heroStyles.statusBadge}`}
          >
            {result.statusLevel === 'great' ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : result.statusLevel === 'moderate' ? (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {heroStyles.statusLabel}
          </span>
        </div>

        <h2
          id="step-3-heading"
          className="font-display mt-3 text-balance text-2xl font-extrabold leading-tight tracking-tight sm:text-[1.75rem]"
        >
          {result.isSelfSufficient ? (
            <>♾️ Obegränsat (Självförsörjande!)</>
          ) : (
            <>
              🏕 Du klarar dig i:{' '}
              <span className="font-mono tabular-nums underline decoration-current/30 underline-offset-4">
                {formatSv(result.daysAutonomous ?? 0, 1)} dygn
              </span>{' '}
              utan elstolpe!
            </>
          )}
        </h2>

        <p className={`mt-2 text-xs leading-relaxed sm:text-sm ${heroStyles.subtext}`}>
          {result.isSelfSufficient
            ? `Solceller och körning laddar +${formatIntSv(result.netWhPerDay)} Wh mer per dygn än du förbrukar. Utan någon sol alls har du ändå ${formatSv(result.noSunDaysReserve, 1)} dygn i ren batterireserv.`
            : `Beräknat på ${formatIntSv(result.usableWh)} Wh användbar batterikapacitet (${batteryState.batteryType === 'lifepo4' ? '90 % LiFePO4' : '50 % säker AGM-gräns'}).`}
        </p>
      </div>

      {/* Daily Energy Balance */}
      <div className="rounded-xl bg-[#F6F5F0] p-4">
        <h3 className="font-display text-sm font-bold text-[#1C2420]">
          Energibalans per dygn
        </h3>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#526058]">Förbrukning per dygn</span>
            <span className="font-mono font-semibold text-[#9F2B1D] tabular-nums">
              −{formatIntSv(result.totalConsumptionWhPerDay)} Wh{' '}
              <span className="text-xs font-normal text-[#6B7670]">
                (−{formatSv(result.totalConsumptionAhPerDay, 1)} Ah)
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#526058]">Laddning från solceller</span>
            <span className="font-mono font-semibold text-[#1F4E3D] tabular-nums">
              +{formatIntSv(result.solarWhPerDay)} Wh{' '}
              <span className="text-xs font-normal text-[#6B7670]">
                (+{formatSv(result.solarAhPerDay, 1)} Ah)
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#526058]">Laddning från körning (DC-DC)</span>
            <span className="font-mono font-semibold text-[#1F4E3D] tabular-nums">
              +{formatIntSv(result.drivingWhPerDay)} Wh{' '}
              <span className="text-xs font-normal text-[#6B7670]">
                (+{formatSv(result.drivingAhPerDay, 1)} Ah)
              </span>
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E2DDD2] pt-2.5">
            <span className="font-semibold text-[#1C2420]">= Netto per dygn</span>
            <span
              className={`inline-flex items-center gap-1 font-mono text-base font-bold tabular-nums ${
                netPositive ? 'text-[#1F4E3D]' : 'text-[#9F2B1D]'
              }`}
            >
              {netPositive ? (
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-4 w-4" aria-hidden="true" />
              )}
              {netPositive ? '+' : '−'}
              {formatIntSv(Math.abs(result.netWhPerDay))} Wh
              <span className="text-xs font-semibold opacity-80">
                ({netPositive ? '+' : '−'}
                {formatSv(Math.abs(result.netAhPerDay), 1)} Ah)
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Day-by-Day Visual Battery Meter */}
      <div className="rounded-xl border border-[#EFECE4] bg-[#FAF9F5] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[#1C2420]">
            Batterinivå dag för dag
          </h3>
          <span className="text-[11px] text-[#6B7670]">
            {batteryState.batteryType === 'agm'
              ? 'Användbar del (0 % = 50 % säker AGM-gräns)'
              : 'Användbar del (0 % = 10 % BMS-reserv)'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
          {result.dayForecasts.map((dayItem) => {
            const pct = dayItem.usablePercent;
            const barColor =
              pct >= 55
                ? 'bg-[#1F4E3D]'
                : pct >= 25
                  ? 'bg-[#D97706]'
                  : pct > 0
                    ? 'bg-[#C2410C]'
                    : 'bg-[#E5E1D8]';

            return (
              <div key={dayItem.day} className="flex flex-col items-center">
                <span className="mb-1 font-mono text-[11px] font-bold text-[#1C2420] tabular-nums">
                  {pct}%
                </span>
                {/* Battery column shell */}
                <div className="flex flex-col items-center">
                  <div className="h-1 w-3 rounded-t-xs bg-[#C9C3B4]" />
                  <div className="relative flex h-24 w-8 items-end overflow-hidden rounded-lg border border-[#D8D3C6] bg-white p-0.5 sm:w-9">
                    <div
                      className={`w-full rounded-sm transition-all duration-300 ${barColor}`}
                      style={{height: `${Math.max(pct, pct > 0 ? 6 : 0)}%`}}
                    />
                  </div>
                </div>
                <span className="mt-1.5 text-[11px] font-medium text-[#526058]">
                  {dayItem.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Smart Advisor (3 concrete tips) */}
      <div>
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-[#C26A0E]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-[#1C2420]">
            Smart rådgivare — 3 konkreta tips för ditt fordon
          </h3>
        </div>
        <div className="mt-2.5 space-y-2.5">
          {result.tips.map((tip) => (
            <div
              key={tip.id}
              className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-3.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-xs font-bold text-[#1C2420] sm:text-sm">
                  {tip.title}
                </h4>
                <span className="font-mono text-xs font-bold text-[#1F4E3D] tabular-nums">
                  {tip.impactLabel}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#526058]">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Gas & Water Cross-Link */}
      <button
        type="button"
        onClick={onJumpToGasWater}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#E6E2D8] bg-[#F6F5F0] px-4 py-3 text-left transition-colors hover:border-[#1F4E3D]/40 hover:bg-[#EFECE4]"
      >
        <div className="text-xs text-[#526058]">
          <span className="font-semibold text-[#1C2420]">🔥 Gasol &amp; 💧 Vatten:</span>{' '}
          Gasol ca <strong className="font-mono text-[#1C2420]">{formatSv(gasWaterResult.gasDays, 1)}</strong> dygn ·
          Vatten ca <strong className="font-mono text-[#1C2420]">{formatSv(gasWaterResult.waterDays, 1)}</strong> dygn
        </div>
        <span className="shrink-0 text-xs font-semibold text-[#1F4E3D]">Justera →</span>
      </button>

      {/* Share / Copy Button */}
      <button
        type="button"
        onClick={handleCopyResult}
        className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] ${
          copied
            ? 'bg-[#186A4B] text-white'
            : 'bg-[#1C2420] text-white hover:bg-[#1F4E3D]'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Kopierat! Klistra in i Facebook-grupp eller chatt</span>
          </>
        ) : (
          <>
            <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
            <span>📋 Kopiera min fricamping-uträkning</span>
          </>
        )}
      </button>

      {/* Quiet educational micro-note */}
      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#7A847D]">
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Dina inställningar sparas automatiskt i webbläsaren inför nästa resa.</span>
      </p>
    </section>
  );
};
