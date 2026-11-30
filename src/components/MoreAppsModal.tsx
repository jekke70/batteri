import React, {useEffect} from 'react';
import {ExternalLink, X} from 'lucide-react';
import {CRAZY_CAMPER_APPS} from '../data/presets';

interface MoreAppsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MoreAppsModal: React.FC<MoreAppsModalProps> = ({isOpen, onClose}) => {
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
      aria-labelledby="more-apps-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#E6E2D8] bg-[#FAF9F5] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D8D3C6] sm:hidden" />

        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E2D8] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="more-apps-title"
              className="font-display text-lg font-extrabold text-[#1C2420] sm:text-xl"
            >
              🎪 Crazy Camper – Fler appar &amp; spel
            </h2>
            <p className="mt-0.5 text-sm text-[#526058]">
              Gratis verktyg, kartor och spel skapade för husbil, plåtis och husvagn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng översikt"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6E2D8] bg-white text-[#526058] transition-colors hover:bg-[#EFECE4] hover:text-[#1C2420]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* App grid */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CRAZY_CAMPER_APPS.map((app) => {
              if (app.isCurrent) {
                return (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[#1F4E3D] bg-[#EDF6F1] p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-2xl leading-none" aria-hidden="true">
                          {app.emoji}
                        </span>
                        <span className="inline-flex shrink-0 items-center rounded-md bg-[#1F4E3D] px-2 py-0.5 text-xs font-semibold text-white">
                          ✓ Du är här
                        </span>
                      </div>
                      <h3 className="font-display mt-2.5 text-sm font-bold text-[#143529]">
                        {app.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#345446]">
                        {app.description}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-white p-4 transition-all hover:border-[#1F4E3D]/45 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {app.emoji}
                      </span>
                      <ExternalLink
                        className="h-4 w-4 shrink-0 text-[#8A948D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1F4E3D]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display mt-2.5 text-sm font-bold text-[#1C2420] group-hover:text-[#1F4E3D]">
                      {app.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#526058]">
                      {app.description}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E6E2D8] bg-white px-5 py-3.5 sm:px-6">
          <a
            href="https://crazycamper.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#1F4E3D] underline-offset-2 hover:underline"
          >
            Besök crazycamper.org →
          </a>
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
