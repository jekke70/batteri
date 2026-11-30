import React from 'react';
import {Check, Droplets, Flame, Users} from 'lucide-react';
import {GAS_BOTTLES, GAS_SEASONS, WATER_STYLES} from '../data/presets';
import type {
  BatteryCalculationResult,
  GasBottleType,
  GasSeasonTemp,
  GasWaterResult,
  GasWaterState,
  WaterUsageStyle,
} from '../types';
import {formatIntSv, formatSv} from '../utils/calculations';

interface GasWaterSectionProps {
  state: GasWaterState;
  result: GasWaterResult;
  batteryResult: BatteryCalculationResult;
  onChange: (updater: (prev: GasWaterState) => GasWaterState) => void;
}

export const GasWaterSection: React.FC<GasWaterSectionProps> = ({
  state,
  result,
  batteryResult,
  onChange,
}) => {
  // Determine limiting factor across El, Gasol & Vatten
  const electricDays = batteryResult.isSelfSufficient
    ? Number.POSITIVE_INFINITY
    : (batteryResult.daysAutonomous ?? 0);

  const pillars = [
    {
      id: 'el',
      emoji: '⚡',
      label: 'Batteri & Sol',
      days: electricDays,
      display: batteryResult.isSelfSufficient
        ? 'Obegränsat'
        : `${formatSv(electricDays, 1)} dygn`,
    },
    {
      id: 'gas',
      emoji: '🔥',
      label: 'Gasol',
      days: result.gasDays,
      display: `${formatSv(result.gasDays, 1)} dygn`,
    },
    {
      id: 'water',
      emoji: '💧',
      label: 'Färskvatten',
      days: result.waterDays,
      display: `${formatSv(result.waterDays, 1)} dygn`,
    },
  ];

  const limiting = pillars.reduce((min, cur) => (cur.days < min.days ? cur : min), pillars[0]);

  return (
    <div className="space-y-6">
      {/* Combined 3-Pillar Bottleneck Summary */}
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#1F4E3D]">Helhetskoll vid fricamping</p>
            <h2 className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#1C2420] sm:text-xl">
              🔥 Gasol- &amp; Vattenkoll vid fricamping
            </h2>
            <p className="mt-1 text-xs text-[#526058] sm:text-sm">
              Räkna ut hur länge P11 / PC10-gasolen och färskvattentanken räcker utifrån temperatur
              och antal personer.
            </p>
          </div>
          <div className="rounded-xl bg-[#EDF6F1] px-3.5 py-2 text-xs font-semibold text-[#173C2E]">
            Begränsande faktor:{' '}
            <span className="font-bold">
              {limiting.emoji} {limiting.label} ({limiting.display})
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {pillars.map((pillar) => {
            const isBottleneck = pillar.id === limiting.id;
            return (
              <div
                key={pillar.id}
                className={`rounded-xl border p-4 ${
                  isBottleneck
                    ? 'border-[#C26A0E] bg-[#FFF8EB]'
                    : 'border-[#EFECE4] bg-[#FAF9F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#526058]">
                    {pillar.emoji} {pillar.label}
                  </span>
                  {isBottleneck && (
                    <span className="text-[11px] font-bold text-[#9A5209]">Tar slut först</span>
                  )}
                </div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-[#1C2420] tabular-nums">
                  {pillar.display}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-column Gas & Water Calculators */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GASOL CARD */}
        <section
          aria-labelledby="gas-heading"
          className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3
                id="gas-heading"
                className="font-display text-lg font-extrabold text-[#1C2420]"
              >
                🔥 Gasolflaska (P11 / PC10)
              </h3>
              <p className="mt-0.5 text-xs text-[#526058]">
                Utomhustemperaturen styr störst del av gasolförbrukningen.
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4E5] text-[#C26A0E]">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          {/* Result highlight */}
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFF8EB] p-4 border border-[#F0DCBA]">
            <div>
              <p className="text-xs font-medium text-[#7A4B16]">Gasolen räcker i ca</p>
              <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#3F2305] tabular-nums">
                {formatSv(result.gasDays, 1)} dygn
              </p>
            </div>
            <div className="text-right font-mono text-xs text-[#7A4B16] tabular-nums">
              <div>{formatSv(result.gasRemainingKg, 1)} kg kvar</div>
              <div className="mt-0.5 font-semibold">
                ≈ {formatSv(result.gasKgPerDay, 2)} kg/dygn
              </div>
            </div>
          </div>

          {/* Bottle type */}
          <div className="mt-5">
            <span className="block text-sm font-semibold text-[#1C2420]">Välj gasolflaska</span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {(Object.keys(GAS_BOTTLES) as GasBottleType[]).map((key) => {
                const b = GAS_BOTTLES[key];
                const active = state.bottleType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onChange((prev) => ({...prev, bottleType: key}))}
                    aria-pressed={active}
                    className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#C26A0E] bg-[#FFF8EB] ring-1 ring-[#C26A0E]'
                        : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
                    }`}
                  >
                    <span className="font-display text-xs font-bold text-[#1C2420] sm:text-sm">
                      {b.label}
                    </span>
                    <span className="mt-0.5 font-mono text-[11px] text-[#6B7670]">
                      {b.kg} kg gasol
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fill percent */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="gas-fill-range" className="font-semibold text-[#1C2420]">
                Hur full är flaskan nu?
              </label>
              <span className="font-mono font-bold text-[#9A5209] tabular-nums">
                {state.bottleFillPercent} % ({formatSv(result.gasRemainingKg, 1)} kg)
              </span>
            </div>
            <input
              id="gas-fill-range"
              type="range"
              min={10}
              max={100}
              step={5}
              value={state.bottleFillPercent}
              onChange={(e) =>
                onChange((prev) => ({...prev, bottleFillPercent: Number(e.target.value)}))
              }
              className="camper-range camper-range-amber mt-2.5"
            />
          </div>

          {/* Temperature / Season */}
          <div className="mt-5">
            <span className="block text-sm font-semibold text-[#1C2420]">
              Utomhustemperatur
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(GAS_SEASONS) as GasSeasonTemp[]).map((key) => {
                const s = GAS_SEASONS[key];
                const active = state.seasonTemp === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onChange((prev) => ({...prev, seasonTemp: key}))}
                    aria-pressed={active}
                    className={`flex min-h-[56px] items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all ${
                      active
                        ? 'border-[#C26A0E] bg-[#FFF8EB] ring-1 ring-[#C26A0E]'
                        : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
                    }`}
                  >
                    <div>
                      <div className="font-display text-xs font-bold text-[#1C2420]">
                        {s.emoji} {s.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#6B7670]">{s.tempRange}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gas toggles */}
          <div className="mt-5 space-y-2.5 border-t border-[#EFECE4] pt-4">
            <button
              type="button"
              onClick={() => onChange((prev) => ({...prev, gasHeating: !prev.gasHeating}))}
              aria-pressed={state.gasHeating}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl bg-[#FAF9F5] px-3.5 py-2.5 text-left hover:bg-[#F3F1EA]"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                    state.gasHeating
                      ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                      : 'border-[#C9C3B4] bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#1C2420]">
                    Gasolvärmare (Truma / Alde)
                  </div>
                  <div className="text-[11px] text-[#6B7670]">
                    Bocka ur om du värmer med dieselvärmare
                  </div>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#526058]">
                {state.gasHeating ? 'Aktiv' : 'Av'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChange((prev) => ({...prev, gasFridge: !prev.gasFridge}))}
              aria-pressed={state.gasFridge}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl bg-[#FAF9F5] px-3.5 py-2.5 text-left hover:bg-[#F3F1EA]"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                    state.gasFridge
                      ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                      : 'border-[#C9C3B4] bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#1C2420]">
                    Gasoldrivet kylskåp (absorptionskyl)
                  </div>
                  <div className="text-[11px] text-[#6B7670]">Drar ca 0,35 kg gasol/dygn</div>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#526058]">
                {state.gasFridge ? 'Aktiv' : 'Av'}
              </span>
            </button>
          </div>
        </section>

        {/* WATER CARD */}
        <section
          aria-labelledby="water-heading"
          className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3
                id="water-heading"
                className="font-display text-lg font-extrabold text-[#1C2420]"
              >
                💧 Färskvattentank
              </h3>
              <p className="mt-0.5 text-xs text-[#526058]">
                Antal personer och duschvanor avgör hur länge vattnet räcker.
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF5FA] text-[#1D6B8F]">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          {/* Result highlight */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C6E2F0] bg-[#F2F9FC] p-4">
            <div>
              <p className="text-xs font-medium text-[#1F5570]">Färskvattnet räcker i ca</p>
              <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#10384C] tabular-nums">
                {formatSv(result.waterDays, 1)} dygn
              </p>
            </div>
            <div className="text-right font-mono text-xs text-[#1F5570] tabular-nums">
              <div>{formatIntSv(result.waterRemainingLiters)} liter kvar</div>
              <div className="mt-0.5 font-semibold">
                ≈ {formatIntSv(result.waterLitersPerDay)} liter/dygn
              </div>
            </div>
          </div>

          {/* Tank size */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="water-tank-range" className="font-semibold text-[#1C2420]">
                Storlek på färskvattentank
              </label>
              <span className="font-mono font-bold text-[#1C2420] tabular-nums">
                {state.waterTankLiters} liter
              </span>
            </div>
            <input
              id="water-tank-range"
              type="range"
              min={20}
              max={250}
              step={10}
              value={state.waterTankLiters}
              onChange={(e) =>
                onChange((prev) => ({...prev, waterTankLiters: Number(e.target.value)}))
              }
              className="camper-range mt-2.5"
            />
            <div className="mt-1.5 flex gap-1.5">
              {[40, 80, 100, 120, 150].map((liters) => (
                <button
                  key={liters}
                  type="button"
                  onClick={() => onChange((prev) => ({...prev, waterTankLiters: liters}))}
                  className={`min-h-[30px] rounded-lg px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    state.waterTankLiters === liters
                      ? 'bg-[#1F4E3D] text-white'
                      : 'bg-[#F3F1EA] text-[#526058] hover:bg-[#E7E3D7]'
                  }`}
                >
                  {liters} L
                </button>
              ))}
            </div>
          </div>

          {/* Water fill percent */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="water-fill-range" className="font-semibold text-[#1C2420]">
                Aktuell nivå i tanken
              </label>
              <span className="font-mono font-bold text-[#1D6B8F] tabular-nums">
                {state.waterFillPercent} % ({formatIntSv(result.waterRemainingLiters)} L)
              </span>
            </div>
            <input
              id="water-fill-range"
              type="range"
              min={10}
              max={100}
              step={5}
              value={state.waterFillPercent}
              onChange={(e) =>
                onChange((prev) => ({...prev, waterFillPercent: Number(e.target.value)}))
              }
              className="camper-range mt-2.5"
            />
          </div>

          {/* People count */}
          <div className="mt-5">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1C2420]">
              <Users className="h-4 w-4 text-[#1F4E3D]" aria-hidden="true" />
              Antal personer i fordonet
            </span>
            <div className="mt-2 grid grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((count) => {
                const active = state.peopleCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChange((prev) => ({...prev, peopleCount: count}))}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border font-mono text-sm font-bold transition-colors ${
                      active
                        ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                        : 'border-[#E6E2D8] bg-[#FAF9F5] text-[#1C2420] hover:border-[#1F4E3D]/40'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Water usage style */}
          <div className="mt-5">
            <span className="block text-sm font-semibold text-[#1C2420]">
              Vattenförbrukning per person
            </span>
            <div className="mt-2 space-y-2">
              {(Object.keys(WATER_STYLES) as WaterUsageStyle[]).map((styleKey) => {
                const s = WATER_STYLES[styleKey];
                const active = state.waterUsageStyle === styleKey;
                return (
                  <button
                    key={styleKey}
                    type="button"
                    onClick={() => onChange((prev) => ({...prev, waterUsageStyle: styleKey}))}
                    aria-pressed={active}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? 'border-[#1F4E3D] bg-[#EDF6F1] ring-1 ring-[#1F4E3D]'
                        : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
                    }`}
                  >
                    <div>
                      <div className="font-display text-xs font-bold text-[#1C2420] sm:text-sm">
                        {s.emoji} {s.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#526058]">{s.desc}</div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#1F4E3D] tabular-nums">
                      ~{s.litersPerPersonPerDay} L/pers
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
