import React from 'react';
import { ArrowLeftRight, Cpu } from 'lucide-react';

export type ActiveView = 'dashboard' | 'detail' | 'compare';

interface NavbarProps {
  activeView: ActiveView;
  hasCalculated: boolean;
  onNavigate: (view: ActiveView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  hasCalculated,
  onNavigate,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 bg-[#0B66C3] text-white border-b-2 border-[#0F172A]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] rounded-lg cursor-pointer"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1FB16E] border-2 border-[#0F172A] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 text-[#0F172A]" aria-hidden="true" />
          </span>
          <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white">
            Unmasking AI
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-semibold"
        >
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'dashboard'
                ? 'border-[#F59E0B] text-white'
                : 'border-transparent text-blue-100 hover:text-white'
            }`}
          >
            <span className="sm:hidden">Prioritas</span>
            <span className="hidden sm:inline">Prioritas &amp; Hasil</span>
          </button>

          {hasCalculated && (
            <button
              type="button"
              onClick={() => onNavigate('detail')}
              className={`hidden sm:inline-block whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'detail'
                  ? 'border-[#F59E0B] text-white'
                  : 'border-transparent text-blue-100 hover:text-white'
              }`}
            >
              Detail Analisis
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className={`editorial-button inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'compare'
                ? 'bg-[#F59E0B] text-[#0F172A]'
                : 'bg-[#FFFBF7] text-[#0F172A]'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Bandingkan</span>
            <span className="hidden sm:inline">Bandingkan AI</span>
          </button>
        </div>
      </div>
    </header>
  );
};
