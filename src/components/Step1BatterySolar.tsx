import React from 'react';
import {AlertTriangle, BatteryCharging, Car, Info, Sun} from 'lucide-react';
import {WEATHER_MODES} from '../data/presets';
import type {
  BatteryCalculationResult,
  BatterySetupState,
  BatteryType,
  WeatherMode,
} from '../types';
import {formatIntSv, formatSv} from '../utils/calculations';

interface Step1BatterySolarProps {
  state: BatterySetupState;
  result: BatteryCalculationResult;
  onChange: (updater: (prev: BatterySetupState) => BatterySetupState) => void;
}

export const Step1BatterySolar: React.FC<Step1BatterySolarProps> = ({
  state,
  result,
  onChange,
}) => {
  const setBatteryType = (batteryType: BatteryType) => {
    onChange((prev) => ({...prev, batteryType, activePresetId: null}));
  };

  const setCapacityAh = (val: number) => {
    const clamped = Math.max(50, Math.min(600, Math.round(val)));
    onChange((prev) => ({...prev, capacityAh: clamped, activePresetId: null}));
  };

  const setSolarWatts = (val: number) => {
    const clamped = Math.max(0, Math.min(800, Math.round(val)));
    onChange((prev) => ({...prev, solarWatts: clamped, activePresetId: null}));
  };

  const setWeatherMode = (weatherMode: WeatherMode) => {
    onChange((prev) => ({...prev, weatherMode, activePresetId: null}));
  };

  const setDrivingHours = (val: number) => {
    const clamped = Math.max(0, Math.min(4, val));
    onChange((prev) => ({...prev, drivingHoursPerDay: clamped, activePresetId: null}));
  };

  const setAlternatorAmps = (amps: number) => {
    onChange((prev) => ({...prev, alternatorAmps: amps, activePresetId: null}));
  };

  return (
    <section
      aria-labelledby="step-1-heading"
      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Section Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#1F4E3D]">Steg 1 av 3</p>
          <h2
            id="step-1-heading"
            className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#1C2420] sm:text-xl"
          >
            Batteribank &amp; Laddning
          </h2>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF6F1] text-[#1F4E3D]">
          <BatteryCharging className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* 1. Batterityp */}
      <div className="mt-5">
        <label className="block text-sm font-semibold text-[#1C2420]">Batterityp i bodelen</label>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setBatteryType('lifepo4')}
            aria-pressed={state.batteryType === 'lifepo4'}
            className={`flex min-h-[72px] flex-col items-start rounded-xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] ${
              state.batteryType === 'lifepo4'
                ? 'border-[#1F4E3D] bg-[#EDF6F1] ring-1 ring-[#1F4E3D]'
                : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-[#1C2420]">
                Litium (LiFePO4)
              </span>
              <span className="font-mono text-xs font-bold text-[#1F4E3D] tabular-nums">
                90 % användbart
              </span>
            </div>
            <span className="mt-1 text-xs text-[#526058]">
              Tål djupurladdning (12,8 V) &amp; laddar snabbt via sol/DC-DC.
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBatteryType('agm')}
            aria-pressed={state.batteryType === 'agm'}
            className={`flex min-h-[72px] flex-col items-start rounded-xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] ${
              state.batteryType === 'agm'
                ? 'border-[#B45309] bg-[#FEF8EC] ring-1 ring-[#B45309]'
                : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-[#1C2420]">
                AGM / Gel / Bly-syra
              </span>
              <span className="font-mono text-xs font-bold text-[#9A4D09] tabular-nums">
                50 % säkert
              </span>
            </div>
            <span className="mt-1 text-xs text-[#526058]">
              Standardbatteri (12,0 V). Bör aldrig laddas ur under 50 %.
            </span>
          </button>
        </div>

        {/* Educational explanation */}
        {state.batteryType === 'agm' ? (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#EED9AE] bg-[#FFFBF2] p-3.5 text-xs leading-relaxed text-[#6B3F0B]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-[#543006]">
                Varför bara 50 % på AGM, Gel &amp; bly-syra?
              </strong>{' '}
              Om du laddar ur ett blybatteri under 50 % bildas hårda blysulfatkristaller
              (sulfatering) på plattorna. Det skadar batteriet permanent och kan halvera livslängden
              efter bara några få resor. Därför räknar kalkylatorn med 50 % säker kapacitet.
            </div>
          </div>
        ) : (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#D4E7DC] bg-[#F5FAF7] p-3 text-xs leading-relaxed text-[#2C4E3E]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4E3D]" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-[#173C2E]">Tips om Litium (LiFePO4):</strong>{' '}
              Inbyggt BMS skyddar batteriet så du tryggt kan utnyttja 90 % av kapaciteten (ner till
              10 % kvar) med jämn spänning (12,8 V) — nästan dubbelt så mycket energi som ett lika
              stort AGM-batteri.
            </div>
          </div>
        )}
      </div>

      {/* 2. Batterikapacitet i Ah */}
      <div className="mt-6 border-t border-[#EFECE4] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="capacity-ah-input" className="text-sm font-semibold text-[#1C2420]">
            Total batterikapacitet (Ah)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="capacity-ah-input"
              type="number"
              min={50}
              max={600}
              step={10}
              value={state.capacityAh}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed)) setCapacityAh(parsed);
              }}
              className="h-10 w-22 rounded-xl border border-[#D8D3C6] bg-[#FAF9F5] px-2.5 text-right font-mono text-sm font-bold text-[#1C2420] tabular-nums focus:border-[#1F4E3D] focus:bg-white focus:outline-none"
            />
            <span className="font-mono text-xs font-semibold text-[#526058]">Ah</span>
          </div>
        </div>

        <div className="mt-3">
          <input
            type="range"
            min={50}
            max={600}
            step={10}
            value={state.capacityAh}
            onChange={(e) => setCapacityAh(Number(e.target.value))}
            aria-label="Batterikapacitet i amperetimmar"
            className="camper-range"
          />
          <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#7A847D] tabular-nums">
            <span>50 Ah</span>
            <span>200 Ah</span>
            <span>400 Ah</span>
            <span>600 Ah</span>
          </div>
        </div>

        {/* Usable energy readout */}
        <div className="mt-3.5 grid grid-cols-2 gap-3 rounded-xl bg-[#F6F5F0] p-3.5">
          <div>
            <p className="text-xs text-[#526058]">Användbara Wattimmar</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-[#1F4E3D] tabular-nums sm:text-xl">
              {formatIntSv(result.usableWh)} <span className="text-xs font-semibold">Wh</span>
            </p>
          </div>
          <div className="border-l border-[#E2DDD2] pl-3">
            <p className="text-xs text-[#526058]">Användbara Amperetimmar</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-[#1C2420] tabular-nums sm:text-xl">
              {formatSv(result.usableAh, 0)} <span className="text-xs font-semibold">Ah</span>
            </p>
          </div>
        </div>
      </div>

      {/* 3. Solceller på taket */}
      <div className="mt-6 border-t border-[#EFECE4] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="solar-watts-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#1C2420]"
          >
            <Sun className="h-4 w-4 text-[#C26A0E]" aria-hidden="true" />
            Solceller på taket (Watt)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="solar-watts-input"
              type="number"
              min={0}
              max={800}
              step={10}
              value={state.solarWatts}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed)) setSolarWatts(parsed);
              }}
              className="h-10 w-22 rounded-xl border border-[#D8D3C6] bg-[#FAF9F5] px-2.5 text-right font-mono text-sm font-bold text-[#1C2420] tabular-nums focus:border-[#C26A0E] focus:bg-white focus:outline-none"
            />
            <span className="font-mono text-xs font-semibold text-[#526058]">W</span>
          </div>
        </div>

        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={800}
            step={10}
            value={state.solarWatts}
            onChange={(e) => setSolarWatts(Number(e.target.value))}
            aria-label="Solcellseffekt på taket i watt"
            className="camper-range camper-range-amber"
          />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#526058]">
            <div className="flex gap-1.5">
              {[0, 150, 200, 400].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSolarWatts(w)}
                  className={`min-h-[30px] rounded-lg px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    state.solarWatts === w
                      ? 'bg-[#C26A0E] text-white'
                      : 'bg-[#F3F1EA] text-[#526058] hover:bg-[#E7E3D7]'
                  }`}
                >
                  {w} W
                </button>
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-[#9A5209] tabular-nums">
              +{formatIntSv(result.solarWhPerDay)} Wh / +{formatSv(result.solarAhPerDay, 1)} Ah/dygn
            </span>
          </div>
        </div>

        {/* Säsong & Väderläge */}
        <div className="mt-4">
          <span className="block text-xs font-semibold text-[#526058]">
            Säsong &amp; väderläge (påverkar solcellernas verkliga utbyte)
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(Object.keys(WEATHER_MODES) as WeatherMode[]).map((modeKey) => {
              const mode = WEATHER_MODES[modeKey];
              const active = state.weatherMode === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => setWeatherMode(modeKey)}
                  aria-pressed={active}
                  className={`flex min-h-[76px] flex-col items-start justify-between rounded-xl border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] ${
                    active
                      ? 'border-[#C26A0E] bg-[#FFF8EB] ring-1 ring-[#C26A0E]'
                      : 'border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#C9C3B4]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base leading-none" aria-hidden="true">
                      {mode.emoji}
                    </span>
                    <span className="font-display text-xs font-bold text-[#1C2420]">
                      {mode.label}
                    </span>
                  </div>
                  <span className="mt-1.5 font-mono text-[11px] font-medium text-[#6B5439]">
                    {mode.rangeLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Körning per dag (DC-DC / Generatorladdning) */}
      <div className="mt-6 border-t border-[#EFECE4] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="driving-hours-range"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#1C2420]"
          >
            <Car className="h-4 w-4 text-[#1F4E3D]" aria-hidden="true" />
            Körning per dag (DC-DC / Generator)
          </label>
          <span className="font-mono text-sm font-bold text-[#1C2420] tabular-nums">
            {formatSv(state.drivingHoursPerDay, 1)} tim/dag
          </span>
        </div>

        <div className="mt-3">
          <input
            id="driving-hours-range"
            type="range"
            min={0}
            max={4}
            step={0.5}
            value={state.drivingHoursPerDay}
            onChange={(e) => setDrivingHours(Number(e.target.value))}
            className="camper-range"
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526058]">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-[#6B7670]">Laddström:</span>
              {[20, 25, 30].map((amps) => (
                <button
                  key={amps}
                  type="button"
                  onClick={() => setAlternatorAmps(amps)}
                  className={`min-h-[28px] rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                    state.alternatorAmps === amps
                      ? 'bg-[#1F4E3D] text-white'
                      : 'bg-[#F3F1EA] text-[#526058] hover:bg-[#E7E3D7]'
                  }`}
                >
                  {amps} A
                </button>
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-[#1F4E3D] tabular-nums">
              +{formatIntSv(result.drivingWhPerDay)} Wh / +{formatSv(result.drivingAhPerDay, 1)}{' '}
              Ah/dygn
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
