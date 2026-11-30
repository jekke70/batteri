import React, {useState} from 'react';
import {Check, Minus, PlugZap, Plus, Trash2} from 'lucide-react';
import type {
  BatteryCalculationResult,
  BatterySetupState,
  ConnectivityVariant,
  ConsumerItem,
} from '../types';
import {formatIntSv, formatSv} from '../utils/calculations';

interface Step2ConsumersProps {
  state: BatterySetupState;
  result: BatteryCalculationResult;
  onChange: (updater: (prev: BatterySetupState) => BatterySetupState) => void;
}

export const Step2Consumers: React.FC<Step2ConsumersProps> = ({
  state,
  result,
  onChange,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customWatts, setCustomWatts] = useState('40');
  const [customHours, setCustomHours] = useState('2');
  const [formError, setFormError] = useState<string | null>(null);

  const toggleConsumer = (id: string) => {
    onChange((prev) => ({
      ...prev,
      activePresetId: null,
      consumers: prev.consumers.map((c) => (c.id === id ? {...c, enabled: !c.enabled} : c)),
    }));
  };

  const updateConsumer = (id: string, patch: Partial<ConsumerItem>) => {
    onChange((prev) => ({
      ...prev,
      activePresetId: null,
      consumers: prev.consumers.map((c) => (c.id === id ? {...c, ...patch} : c)),
    }));
  };

  const setConnectivityVariant = (variant: ConnectivityVariant) => {
    updateConsumer('connectivity', {
      connectivityVariant: variant,
      watts: variant === 'starlink' ? 45 : 15,
      enabled: true,
    });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    const w = Number(customWatts.replace(',', '.'));
    const h = Number(customHours.replace(',', '.'));

    if (!trimmed) {
      setFormError('Ange ett namn på din pryl (t.ex. Laptop eller CPAP).');
      return;
    }
    if (!Number.isFinite(w) || w <= 0 || w > 3500) {
      setFormError('Ange en giltig effekt i Watt (1 – 3500 W).');
      return;
    }
    if (!Number.isFinite(h) || h <= 0 || h > 24) {
      setFormError('Ange timmar per dygn (0,1 – 24 h).');
      return;
    }

    onChange((prev) => ({
      ...prev,
      activePresetId: null,
      customConsumers: [
        ...prev.customConsumers,
        {
          id: `custom-${Date.now()}`,
          name: trimmed,
          watts: Math.round(w),
          hoursPerDay: Math.round(h * 10) / 10,
          enabled: true,
        },
      ],
    }));
    setCustomName('');
    setCustomWatts('40');
    setCustomHours('2');
    setFormError(null);
    setShowAddForm(false);
  };

  const toggleCustom = (id: string) => {
    onChange((prev) => ({
      ...prev,
      activePresetId: null,
      customConsumers: prev.customConsumers.map((c) =>
        c.id === id ? {...c, enabled: !c.enabled} : c
      ),
    }));
  };

  const removeCustom = (id: string) => {
    onChange((prev) => ({
      ...prev,
      activePresetId: null,
      customConsumers: prev.customConsumers.filter((c) => c.id !== id),
    }));
  };

  return (
    <section
      aria-labelledby="step-2-heading"
      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#1F4E3D]">Steg 2 av 3</p>
          <h2
            id="step-2-heading"
            className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#1C2420] sm:text-xl"
          >
            Din dagliga strömförbrukning
          </h2>
          <p className="mt-1 text-xs text-[#526058]">
            Bocka i dina prylar och justera hur många timmar per dygn de används.
          </p>
        </div>
        <div className="rounded-xl bg-[#F6F5F0] px-3.5 py-2 text-right">
          <div className="text-[11px] font-medium text-[#526058]">Totalt per dygn</div>
          <div className="font-mono text-base font-bold text-[#1C2420] tabular-nums">
            {formatIntSv(result.totalConsumptionWhPerDay)} Wh
            <span className="ml-1.5 text-xs font-medium text-[#526058]">
              ({formatSv(result.totalConsumptionAhPerDay, 1)} Ah)
            </span>
          </div>
        </div>
      </div>

      {/* Consumer list */}
      <div className="mt-5 divide-y divide-[#EFECE4]">
        {state.consumers.map((item) => {
          const dailyWh = item.enabled ? item.watts * item.hoursPerDay : 0;
          const minutes = Math.round(item.hoursPerDay * 60);

          return (
            <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                {/* Left clickable toggle + title */}
                <button
                  type="button"
                  onClick={() => toggleConsumer(item.id)}
                  aria-pressed={item.enabled}
                  className="group flex min-h-[44px] flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      item.enabled
                        ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                        : 'border-[#C9C3B4] bg-white text-transparent group-hover:border-[#1F4E3D]/60'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-base leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span
                        className={`font-display text-sm font-bold transition-colors ${
                          item.enabled ? 'text-[#1C2420]' : 'text-[#6B7670]'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="font-mono text-xs text-[#6B7670] tabular-nums">
                        · {item.watts} W
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B7670]">
                      {item.description}
                    </p>
                  </div>
                </button>

                {/* Right live Wh readout */}
                <div className="shrink-0 pt-0.5 text-right">
                  <div
                    className={`font-mono text-sm font-bold tabular-nums ${
                      item.enabled ? 'text-[#1C2420]' : 'text-[#A0A8A3]'
                    }`}
                  >
                    {formatIntSv(dailyWh)} Wh
                  </div>
                  <div className="text-[11px] text-[#7A847D]">per dygn</div>
                </div>
              </div>

              {/* Expanded controls when enabled */}
              {item.enabled && (
                <div className="mt-3 space-y-2.5 pl-9">
                  {/* Connectivity variant switch (4G/5G vs Starlink) */}
                  {item.isConnectivity && (
                    <div className="inline-flex rounded-xl bg-[#F3F1EA] p-1">
                      <button
                        type="button"
                        onClick={() => setConnectivityVariant('router4g')}
                        className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                          item.connectivityVariant !== 'starlink'
                            ? 'bg-white text-[#1C2420] shadow-xs'
                            : 'text-[#526058] hover:text-[#1C2420]'
                        }`}
                      >
                        4G/5G-router (15 W)
                      </button>
                      <button
                        type="button"
                        onClick={() => setConnectivityVariant('starlink')}
                        className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                          item.connectivityVariant === 'starlink'
                            ? 'bg-white text-[#1C2420] shadow-xs'
                            : 'text-[#526058] hover:text-[#1C2420]'
                        }`}
                      >
                        Starlink (45 W)
                      </button>
                    </div>
                  )}

                  {/* Inverter wattage presets */}
                  {item.isInverter && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs text-[#526058]">Effekt:</span>
                      {[500, 1000, 1500, 2000].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => updateConsumer(item.id, {watts: w})}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                            item.watts === w
                              ? 'bg-[#1F4E3D] text-white'
                              : 'bg-[#F3F1EA] text-[#526058] hover:bg-[#E7E3D7]'
                          }`}
                        >
                          {w} W
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Stepper + Slider for hours/minutes */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Minska tid för ${item.name}`}
                      onClick={() =>
                        updateConsumer(item.id, {
                          hoursPerDay: Math.max(
                            item.minHours,
                            Math.round((item.hoursPerDay - item.stepHours) * 100) / 100
                          ),
                        })
                      }
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D8D3C6] bg-[#FAF9F5] text-[#1C2420] transition-colors hover:bg-[#EFECE4]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <div className="flex-1">
                      <input
                        type="range"
                        min={item.minHours}
                        max={item.maxHours}
                        step={item.stepHours}
                        value={item.hoursPerDay}
                        onChange={(e) =>
                          updateConsumer(item.id, {hoursPerDay: Number(e.target.value)})
                        }
                        aria-label={`Tid per dygn för ${item.name}`}
                        className="camper-range"
                      />
                    </div>

                    <button
                      type="button"
                      aria-label={`Öka tid för ${item.name}`}
                      onClick={() =>
                        updateConsumer(item.id, {
                          hoursPerDay: Math.min(
                            item.maxHours,
                            Math.round((item.hoursPerDay + item.stepHours) * 100) / 100
                          ),
                        })
                      }
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D8D3C6] bg-[#FAF9F5] text-[#1C2420] transition-colors hover:bg-[#EFECE4]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>

                    <span className="w-20 shrink-0 text-right font-mono text-xs font-bold text-[#1C2420] tabular-nums">
                      {item.isInverter
                        ? `${minutes} min/dag`
                        : `${formatSv(item.hoursPerDay, item.hoursPerDay % 1 === 0 ? 0 : 1)} h/dygn`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Custom consumers */}
        {state.customConsumers.map((item) => {
          const dailyWh = item.enabled ? item.watts * item.hoursPerDay : 0;
          return (
            <div key={item.id} className="py-3.5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleCustom(item.id)}
                  aria-pressed={item.enabled}
                  className="flex min-h-[44px] flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      item.enabled
                        ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                        : 'border-[#C9C3B4] bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PlugZap className="h-4 w-4 text-[#1F4E3D]" aria-hidden="true" />
                      <span
                        className={`font-display text-sm font-bold ${
                          item.enabled ? 'text-[#1C2420]' : 'text-[#6B7670]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#6B7670] tabular-nums">
                      {item.watts} W · {formatSv(item.hoursPerDay, 1)} h/dygn
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <div
                      className={`font-mono text-sm font-bold tabular-nums ${
                        item.enabled ? 'text-[#1C2420]' : 'text-[#A0A8A3]'
                      }`}
                    >
                      {formatIntSv(dailyWh)} Wh
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustom(item.id)}
                    aria-label={`Ta bort ${item.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8A948D] transition-colors hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add custom consumer */}
      <div className="mt-5 border-t border-[#EFECE4] pt-4">
        {!showAddForm ? (
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C5BFB0] bg-[#FAF9F5] px-4 py-2.5 text-sm font-semibold text-[#1F4E3D] transition-colors hover:border-[#1F4E3D] hover:bg-[#EDF6F1]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Lägg till egen förbrukare (Watt + timmar/dygn)</span>
          </button>
        ) : (
          <form
            onSubmit={handleAddCustom}
            className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-4"
          >
            <h3 className="font-display text-sm font-bold text-[#1C2420]">
              ➕ Lägg till egen förbrukare
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label
                  htmlFor="custom-name"
                  className="block text-xs font-medium text-[#526058]"
                >
                  Namn på pryl
                </label>
                <input
                  id="custom-name"
                  type="text"
                  placeholder="t.ex. CPAP, Laptop, Kylväska"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#D8D3C6] bg-white px-3 text-sm text-[#1C2420] focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label
                  htmlFor="custom-watts"
                  className="block text-xs font-medium text-[#526058]"
                >
                  Effekt (W)
                </label>
                <input
                  id="custom-watts"
                  type="number"
                  min={1}
                  max={3500}
                  step={1}
                  value={customWatts}
                  onChange={(e) => setCustomWatts(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#D8D3C6] bg-white px-3 font-mono text-sm text-[#1C2420] tabular-nums focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label
                  htmlFor="custom-hours"
                  className="block text-xs font-medium text-[#526058]"
                >
                  Timmar / dygn
                </label>
                <input
                  id="custom-hours"
                  type="number"
                  min={0.1}
                  max={24}
                  step={0.1}
                  value={customHours}
                  onChange={(e) => setCustomHours(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#D8D3C6] bg-white px-3 font-mono text-sm text-[#1C2420] tabular-nums focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>
            </div>
            {formError && (
              <p className="mt-2 text-xs font-medium text-red-700" role="alert">
                {formError}
              </p>
            )}
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormError(null);
                }}
                className="min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#526058] hover:bg-[#EFECE4]"
              >
                Avbryt
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-[#1F4E3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#173C2E]"
              >
                Lägg till pryl
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
