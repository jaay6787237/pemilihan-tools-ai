import React from 'react';
import { Cpu, LogIn, LogOut, ShieldCheck } from 'lucide-react';

export type ActiveView = 'dashboard' | 'detail' | 'compare';

interface NavbarProps {
  activeView: ActiveView;
  hasCalculated: boolean;
  isAdmin: boolean;
  adminUsername: string | null;
  onNavigate: (view: ActiveView) => void;
  onOpenAdminLogin: () => void;
  onLogoutAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  hasCalculated,
  isAdmin,
  adminUsername,
  onNavigate,
  onOpenAdminLogin,
  onLogoutAdmin,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 bg-[#0B66C3] text-white border-b-2 border-[#0F172A]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] rounded-lg"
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
            className={`hidden sm:inline-block whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'dashboard'
                ? 'border-[#F59E0B] text-white'
                : 'border-transparent text-blue-100 hover:text-white'
            }`}
          >
            Prioritas &amp; Hasil
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'compare'
                ? 'border-[#F59E0B] text-white'
                : 'border-transparent text-blue-100 hover:text-white'
            }`}
          >
            <span className="sm:hidden">Bandingkan</span>
            <span className="hidden sm:inline">Bandingkan AI</span>
          </button>

          {hasCalculated && (
            <button
              type="button"
              onClick={() => onNavigate('detail')}
              className={`hidden md:inline-block whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'detail'
                  ? 'border-[#F59E0B] text-white'
                  : 'border-transparent text-blue-100 hover:text-white'
              }`}
            >
              Detail Analisis
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Admin Auth Action */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={onLogoutAdmin}
              className="editorial-button inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#1FB16E] text-[#0F172A] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Keluar dari mode admin (${adminUsername ?? 'admin'})`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Keluar Admin</span>
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="editorial-button inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl bg-[#FFFBF7] text-[#0F172A] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Login Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
