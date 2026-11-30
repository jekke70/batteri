import {useMemo, useRef, useState} from 'react';
import {ArrowDown, RotateCcw} from 'lucide-react';
import {GasWaterSection} from './components/GasWaterSection';
import {Header} from './components/Header';
import {InstallGuideModal} from './components/InstallGuideModal';
import {LegalModal, type LegalTab} from './components/LegalModal';
import {MoreAppsModal} from './components/MoreAppsModal';
import {OfflineIndicator} from './components/OfflineIndicator';
import {Step1BatterySolar} from './components/Step1BatterySolar';
import {Step2Consumers} from './components/Step2Consumers';
import {Step3Results} from './components/Step3Results';
import {
  DEFAULT_BATTERY_STATE,
  DEFAULT_GAS_WATER_STATE,
  VEHICLE_PRESETS,
  createDefaultConsumers,
} from './data/presets';
import {useLocalStorageState} from './hooks/useLocalStorageState';
import {usePWAInstall} from './hooks/usePWAInstall';
import type {BatterySetupState, GasWaterState} from './types';
import {
  calculateBatteryResult,
  calculateGasWaterResult,
  formatSv,
} from './utils/calculations';

type ActiveTab = 'battery' | 'gaswater';

function mergeStoredBatteryState(
  stored: Partial<BatterySetupState>,
  fallback: BatterySetupState
): BatterySetupState {
  const defaultConsumers = createDefaultConsumers();
  const storedConsumers = Array.isArray(stored.consumers) ? stored.consumers : [];

  const mergedConsumers = defaultConsumers.map((def) => {
    const match = storedConsumers.find((c) => c && c.id === def.id);
    if (!match) return def;
    return {
      ...def,
      enabled: typeof match.enabled === 'boolean' ? match.enabled : def.enabled,
      hoursPerDay: typeof match.hoursPerDay === 'number' ? match.hoursPerDay : def.hoursPerDay,
      watts: typeof match.watts === 'number' ? match.watts : def.watts,
      connectivityVariant: match.connectivityVariant ?? def.connectivityVariant,
    };
  });

  return {
    ...fallback,
    ...stored,
    consumers: mergedConsumers,
    customConsumers: Array.isArray(stored.customConsumers) ? stored.customConsumers : [],
  };
}

export default function App() {
  const [batteryState, setBatteryState, resetBatteryState] =
    useLocalStorageState<BatterySetupState>(
      'crazycamper_fricamping_battery_v1',
      DEFAULT_BATTERY_STATE,
      mergeStoredBatteryState
    );

  const [gasWaterState, setGasWaterState, resetGasWaterState] =
    useLocalStorageState<GasWaterState>(
      'crazycamper_fricamping_gaswater_v1',
      DEFAULT_GAS_WATER_STATE
    );

  const [activeTab, setActiveTab] = useState<ActiveTab>('battery');
  const [showMoreApps, setShowMoreApps] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showLegal, setShowLegal] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('terms');

  const openLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setShowLegal(true);
  };

  const resultsRef = useRef<HTMLDivElement | null>(null);
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  const batteryResult = useMemo(() => calculateBatteryResult(batteryState), [batteryState]);
  const gasWaterResult = useMemo(() => calculateGasWaterResult(gasWaterState), [gasWaterState]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowInstallGuide(true);
      }
      return;
    }
    setShowInstallGuide(true);
  };

  const applyPreset = (presetId: string) => {
    const preset = VEHICLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBatteryState({
      ...preset.state,
      consumers: preset.state.consumers.map((c) => ({...c})),
      customConsumers: [],
      activePresetId: preset.id,
    });
    // Also align gas fridge sensibly when switching to Husvagn standard
    if (preset.id === 'husvagn-standard') {
      setGasWaterState((prev) => ({...prev, gasFridge: true, waterTankLiters: 45}));
    } else if (preset.id === 'platis-litium') {
      setGasWaterState((prev) => ({...prev, gasFridge: false, waterTankLiters: 100}));
    }
  };

  const handleResetAll = () => {
    resetBatteryState();
    resetGasWaterState();
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const switchToGasWater = () => {
    setActiveTab('gaswater');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F0] text-[#1C2420]">
      <Header
        isInstalled={isInstalled}
        onInstallClick={handleInstallClick}
        onOpenMoreApps={() => setShowMoreApps(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-5 sm:px-6 sm:pt-6">
        {/* Top Mode Tabs + Presets & Reset Toolbar */}
        <div className="mb-5 space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            {/* Primary Tab Switcher */}
            <div
              role="tablist"
              aria-label="Kalkylatorsektioner"
              className="inline-flex w-full rounded-2xl border border-[#E6E2D8] bg-[#ECE9E0] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'battery'}
                onClick={() => setActiveTab('battery')}
                className={`min-h-[44px] flex-1 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-initial sm:text-sm ${
                  activeTab === 'battery'
                    ? 'bg-white text-[#1F4E3D] shadow-xs'
                    : 'text-[#526058] hover:text-[#1C2420]'
                }`}
              >
                ⚡ Batteri &amp; Solceller
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'gaswater'}
                onClick={() => setActiveTab('gaswater')}
                className={`min-h-[44px] flex-1 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-initial sm:text-sm ${
                  activeTab === 'gaswater'
                    ? 'bg-white text-[#1F4E3D] shadow-xs'
                    : 'text-[#526058] hover:text-[#1C2420]'
                }`}
              >
                🔥 Gasol &amp; Vatten
              </button>
            </div>

            {/* Reset button */}
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D8D3C6] bg-white px-3.5 py-2 text-xs font-semibold text-[#526058] transition-colors hover:border-[#1F4E3D]/40 hover:text-[#1C2420]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>🔄 Nollställ</span>
              </button>
            </div>
          </div>

          {/* Quick Vehicle Presets (shown on Battery tab) */}
          {activeTab === 'battery' && (
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF9F5] p-3.5 sm:p-4">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-bold text-[#526058]">
                  Snabbval efter fordon:
                </span>
                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                  {VEHICLE_PRESETS.map((preset) => {
                    const active = batteryState.activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.id)}
                        className={`flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left transition-all sm:justify-start ${
                          active
                            ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white shadow-xs'
                            : 'border-[#DDD8CA] bg-white text-[#1C2420] hover:border-[#1F4E3D]/50 hover:bg-[#F3F1EA]'
                        }`}
                      >
                        <span className="text-xs font-bold whitespace-nowrap">{preset.label}</span>
                        <span
                          className={`text-[11px] whitespace-nowrap ${
                            active ? 'text-[#C8E4D6]' : 'text-[#6B7670]'
                          }`}
                        >
                          {preset.shortDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Live Mini-Summary Jump Bar (non-sticky so mobile viewport stays open) */}
        {activeTab === 'battery' && (
          <div className="mb-5 lg:hidden">
            <button
              type="button"
              onClick={scrollToResults}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl bg-[#1F4E3D] px-4 py-3 text-left text-white shadow-sm transition-colors hover:bg-[#173C2E]"
            >
              <div>
                <div className="text-[11px] font-medium text-[#C8E4D6]">
                  Uträknad fricamping-tid just nu
                </div>
                <div className="font-display text-base font-extrabold tabular-nums">
                  {batteryResult.isSelfSufficient
                    ? '♾️ Obegränsat (Självförsörjande!)'
                    : `🏕 ${formatSv(batteryResult.daysAutonomous ?? 0, 1)} dygn utan elstolpe`}
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold">
                <span>Resultat</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        )}

        {/* Active View Content */}
        {activeTab === 'battery' ? (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Column: Step 1 & Step 2 */}
            <div className="space-y-6 lg:col-span-7">
              <Step1BatterySolar
                state={batteryState}
                result={batteryResult}
                onChange={setBatteryState}
              />
              <Step2Consumers
                state={batteryState}
                result={batteryResult}
                onChange={setBatteryState}
              />
            </div>

            {/* Right Column: Sticky Live Step 3 Results Panel */}
            <div ref={resultsRef} className="lg:sticky lg:top-24 lg:col-span-5">
              <Step3Results
                batteryState={batteryState}
                result={batteryResult}
                gasWaterState={gasWaterState}
                gasWaterResult={gasWaterResult}
                onJumpToGasWater={switchToGasWater}
              />
            </div>
          </div>
        ) : (
          <GasWaterSection
            state={gasWaterState}
            result={gasWaterResult}
            batteryResult={batteryResult}
            onChange={setGasWaterState}
          />
        )}
      </main>

      {/* Discrete Scandinavian Footer */}
      <footer className="border-t border-[#E6E2D8] bg-[#FAF9F5]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-[#526058] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="max-w-2xl leading-relaxed">
            <strong className="font-semibold text-[#1C2420]">
              ⚡ Crazy Camper: Fricamping- &amp; Batterikalkylatorn
            </strong>{' '}
            · Beräkningarna är riktvärden för planering. Verklig drifttid påverkas av batteriets
            skick, temperatur, skuggning på solceller, laddregulator (MPPT/PWM) och körsätt.
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3.5 font-semibold sm:gap-4">
            <button
              type="button"
              onClick={() => openLegal('terms')}
              className="text-[#526058] underline-offset-2 hover:text-[#1C2420] hover:underline"
            >
              Användarvillkor
            </button>
            <button
              type="button"
              onClick={() => openLegal('privacy')}
              className="text-[#526058] underline-offset-2 hover:text-[#1C2420] hover:underline"
            >
              Integritetspolicy
            </button>
            <a
              href="https://app.crazycamper.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1F4E3D] underline-offset-2 hover:underline"
            >
              ← Tillbaka till app.crazycamper.org
            </a>
            <button
              type="button"
              onClick={() => setShowMoreApps(true)}
              className="text-[#526058] underline-offset-2 hover:text-[#1C2420] hover:underline"
            >
              Fler appar &amp; spel
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Offline Banner */}
      <LegalModal
        isOpen={showLegal}
        initialTab={legalTab}
        onClose={() => setShowLegal(false)}
      />
      <MoreAppsModal isOpen={showMoreApps} onClose={() => setShowMoreApps(false)} />
      <InstallGuideModal
        isOpen={showInstallGuide}
        isIOS={isIOS}
        onClose={() => setShowInstallGuide(false)}
      />
      <OfflineIndicator />
    </div>
  );
}
