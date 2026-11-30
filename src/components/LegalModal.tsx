import React, {useEffect} from 'react';
import {FileText, Shield, X} from 'lucide-react';

export type LegalTab = 'terms' | 'privacy';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'terms',
  onClose,
}) => {
  const [activeTab, setActiveTab] = React.useState<LegalTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#141D18]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#E6E2D8] bg-[#FAF9F5] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D8D3C6] sm:hidden" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E2D8] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-extrabold text-[#1C2420] sm:text-xl"
            >
              ⚖️ Villkor &amp; Integritet
            </h2>
            <p className="mt-0.5 text-xs text-[#526058]">
              Crazy Camper: Fricamping- &amp; Batterikalkylatorn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng villkor"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6E2D8] bg-white text-[#526058] transition-colors hover:bg-[#EFECE4] hover:text-[#1C2420]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="border-b border-[#E6E2D8] bg-[#FAF9F5] px-5 pt-3 sm:px-6">
          <div
            role="tablist"
            aria-label="Välj avsnitt"
            className="inline-flex rounded-xl border border-[#E6E2D8] bg-[#ECE9E0] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'terms'}
              onClick={() => setActiveTab('terms')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                activeTab === 'terms'
                  ? 'bg-white text-[#1F4E3D] shadow-xs'
                  : 'text-[#526058] hover:text-[#1C2420]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Användarvillkor</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'privacy'}
              onClick={() => setActiveTab('privacy')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                activeTab === 'privacy'
                  ? 'bg-white text-[#1F4E3D] shadow-xs'
                  : 'text-[#526058] hover:text-[#1C2420]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Integritetspolicy</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-6 text-sm text-[#36423B] leading-relaxed space-y-5">
          {activeTab === 'terms' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#D4E7DC] bg-[#EDF6F1] p-3.5 text-xs text-[#1F4E3D]">
                <strong>Kort sammanfattning:</strong> Detta verktyg är 100 % gratis och till för att
                underlätta din reseplanering. Alla siffror är uppskattade riktvärden och ersätter inte
                tillverkarens rekommendationer eller sunt förnuft vid hantering av el och gasol.
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  1. Kostnadsfritt verktyg
                </h3>
                <p className="mt-1">
                  Crazy Camper: Fricamping- &amp; Batterikalkylatorn tillhandahålls helt utan kostnad
                  av Crazy Camper (crazycamper.org) som ett pedagogiskt hjälpmedel för alla som
                  reser med husbil, plåtis eller husvagn.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  2. Riktvärden &amp; ansvarsfriskrivning
                </h3>
                <p className="mt-1">
                  Alla uträkningar för batteritid, solcellsutbyte, gasolförbrukning och vattenåtgång
                  bygger på teoretiska modeller, nominella spänningsnivåer (12,8 V för LiFePO4 / 12,0 V
                  för AGM) samt typiska förbrukningsmönster. Faktisk drifttid under verklig fricamping
                  påverkas av en rad yttre omständigheter, däribland:
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#526058]">
                  <li>Batteriets ålder, kondition (State of Health) och faktisk kapacitet.</li>
                  <li>Omgivningstemperatur (kyla sänker batteriers kapacitet och ökar värmebehov).</li>
                  <li>Skuggning på solpaneler, vinkel mot solen, pollen och smuts på panelerna.</li>
                  <li>Laddregulatorns effektivitet (MPPT-regulator ger ca 15–30 % mer än enklare PWM).</li>
                  <li>Inverterförluster (tomgångsförbrukning och 85–92 % verkningsgrad).</li>
                </ul>
                <p className="mt-2">
                  Crazy Camper lämnar inga garantier för att beräknade dygn exakt speglar din
                  verkliga förbrukning. Beräkningarna ska betraktas som vägledande uppskattningar.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  3. Säkerhet vid el- och gasolinstallationer
                </h3>
                <p className="mt-1">
                  Användaren ansvarar alltid själv för att fordonets elsystem, kablage, säkringar,
                  batterier och gasolinstallationer uppfyller gällande säkerhetskrav och
                  föreskrifter. Crazy Camper ansvarar inte för skador på egendom, batterier, fordon
                  eller personer, eller för situationer där energi eller gasol tar slut under resa.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  4. Immateriella rättigheter
                </h3>
                <p className="mt-1">
                  Varumärket Crazy Camper, logotyper, grafisk formgivning, texter och beräkningslogik
                  tillhör Crazy Camper. Verktyget får användas fritt för personligt och
                  icke-kommersiellt bruk.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  5. Ändringar av verktyget
                </h3>
                <p className="mt-1">
                  Vi förbehåller oss rätten att när som helst förbättra, modifiera eller uppdatera
                  kalkylatorns funktioner och beräkningsformler. Tjänsten tillhandahålls i befintligt
                  skick.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#D4E7DC] bg-[#EDF6F1] p-3.5 text-xs text-[#1F4E3D]">
                <strong>Integritet i fokus:</strong> Vi samlar inte in några personuppgifter. Dina
                fordonsinställningar sparas enbart i din egen webbläsare (localStorage) så att du
                slipper mata in dem igen. Ingen spårning, inga tredjepartscookies.
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  1. Ingen insamling av personuppgifter
                </h3>
                <p className="mt-1">
                  Crazy Camper värnar om din personliga integritet. Du behöver inget konto eller
                  inloggning för att använda kalkylatorn. Vi samlar varken in namn, e-postadress,
                  telefonnummer, IP-adresser eller GPS-position.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  2. Lokal lagring i din webbläsare (localStorage)
                </h3>
                <p className="mt-1">
                  För att ge en smidig upplevelse sparas de parametrar du väljer (batterityp,
                  kapacitet i Ah, solceller, bockade förbrukare, gasolflaska och vattentank) lokalt i
                  din webbläsares <code>localStorage</code> på din egen enhet.
                </p>
                <p className="mt-2 text-xs text-[#526058]">
                  Uppgifterna skickas aldrig till någon server. Vill du rensa all sparad data klickar
                  du enkelt på knappen <strong>”🔄 Nollställ”</strong> i appens verktygsfält eller
                  rensar webbplatsdata i din webbläsare.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  3. Inga tredjepartscookies eller annonsspårning
                </h3>
                <p className="mt-1">
                  Webbplatsen använder inga spårningspixlar, annonsnätverk eller spårande kakor från
                  tredje part. Vi utför ingen profilering av våra besökare.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  4. PWA-lagring &amp; offlinefunktionalitet
                </h3>
                <p className="mt-1">
                  Eftersom appen är en Progressive Web App (PWA) sparas applikationens filer
                  (HTML, kod, typsnitt och ikoner) i webbläsarens lokala appcache via en Service
                  Worker. Detta gör det möjligt att öppna och använda kalkylatorn även när du
                  befinner dig helt utanför mobiltäckning i vildmarken.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  5. Urklipp &amp; delning
                </h3>
                <p className="mt-1">
                  När du använder funktionen ”📋 Kopiera min fricamping-uträkning” kopieras enbart en
                  formaterad textsammanfattning till din enhets urklipp. Appen skickar inte detta
                  vidare automatiskt, utan du avgör själv var och med vem du vill dela texten.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#1C2420]">
                  6. Kontakt
                </h3>
                <p className="mt-1">
                  Om du har frågor om våra appar, beräkningar eller vår integritetspolicy är du
                  varmt välkommen att kontakta oss via{' '}
                  <a
                    href="https://crazycamper.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#1F4E3D] underline-offset-2 hover:underline"
                  >
                    crazycamper.org
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E6E2D8] bg-white px-5 py-3.5 sm:px-6">
          <span className="text-xs text-[#526058]">Senast uppdaterad: November 2026</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-[#1F4E3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#173C2E]"
          >
            Stäng
          </button>
        </div>
      </div>
    </div>
  );
};
