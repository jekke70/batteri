import React, {useEffect} from 'react';
import {PlusSquare, Share, Smartphone, X} from 'lucide-react';

interface InstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  isIOS,
  onClose,
}) => {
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
      aria-labelledby="install-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-[#E6E2D8] bg-[#FAF9F5] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D8D3C6] sm:hidden" />

        <div className="flex items-start justify-between gap-3 border-b border-[#E6E2D8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F4E3D] text-white">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="install-guide-title"
                className="font-display text-base font-extrabold text-[#1C2420]"
              >
                📲 Lägg till som app på mobilen
              </h2>
              <p className="text-xs text-[#526058]">Fungerar även helt offline vid fricamping</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng guide"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6E2D8] bg-white text-[#526058] hover:bg-[#EFECE4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* 2-step iPhone / Safari guide */}
          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#1C2420]">
                iPhone &amp; iPad (Safari) — 2 enkla steg
              </h3>
              {isIOS && (
                <span className="text-xs font-semibold text-[#1F4E3D]">Din enhet</span>
              )}
            </div>
            <ol className="mt-3 space-y-3 text-sm text-[#36423B]">
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF6F1] font-mono text-xs font-bold text-[#1F4E3D]">
                  1
                </span>
                <div className="pt-0.5 leading-snug">
                  Tryck på <strong className="font-semibold text-[#1C2420]">Dela-knappen</strong>{' '}
                  <Share className="mx-0.5 inline h-4 w-4 text-[#1F4E3D]" /> längst ned (eller
                  längst upp) i Safari.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF6F1] font-mono text-xs font-bold text-[#1F4E3D]">
                  2
                </span>
                <div className="pt-0.5 leading-snug">
                  Scrolla ned och tryck på{' '}
                  <strong className="font-semibold text-[#1C2420]">
                    Lägg till på hemskärmen
                  </strong>{' '}
                  <PlusSquare className="mx-0.5 inline h-4 w-4 text-[#1F4E3D]" /> och sedan{' '}
                  <strong className="font-semibold text-[#1C2420]">Lägg till</strong>.
                </div>
              </li>
            </ol>
          </div>

          {/* Android / Chrome fallback tip */}
          <div className="rounded-2xl border border-[#E6E2D8] bg-[#F3F1EA] p-4">
            <h3 className="font-display text-sm font-bold text-[#1C2420]">
              Android (Chrome) &amp; Dator
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#526058]">
              Öppna webbläsarmenyn (<strong>⋮</strong> uppe till höger) och välj{' '}
              <strong className="text-[#1C2420]">Installera app</strong> eller{' '}
              <strong className="text-[#1C2420]">Lägg till på startskärmen</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full rounded-xl bg-[#1F4E3D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173C2E]"
          >
            Toppen, jag förstår!
          </button>
        </div>
      </div>
    </div>
  );
};
