import React from 'react';

interface HeaderProps {
  isInstalled: boolean;
  onInstallClick: () => void;
  onOpenMoreApps: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isInstalled,
  onInstallClick,
  onOpenMoreApps,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E2D8] bg-[#FAF9F5]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand lockup */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F4E3D] text-lg text-amber-300 shadow-sm"
            aria-hidden="true"
          >
            ⚡
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-base font-extrabold tracking-tight text-[#1C2420] sm:text-lg">
              ⚡ Fricamping- &amp; Batterikalkylatorn
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#526058]">av Crazy Camper</span>
              <span className="inline-flex items-center rounded-md bg-[#E3F2EA] px-2 py-0.5 text-[11px] font-semibold text-[#184E3A]">
                100 % Gratis verktyg
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {!isInstalled && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1F4E3D] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#173C2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] sm:text-sm"
            >
              <span aria-hidden="true">📲</span>
              <span>Ladda ner appen</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMoreApps}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D8D3C6] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C2420] shadow-xs transition-colors hover:border-[#1F4E3D]/40 hover:bg-[#F3F1EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D] sm:text-sm"
          >
            <span aria-hidden="true">🎪</span>
            <span className="hidden sm:inline">Crazy Camper – Fler appar &amp; spel</span>
            <span className="sm:hidden">Fler appar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
