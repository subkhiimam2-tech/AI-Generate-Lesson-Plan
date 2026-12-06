import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppView = 'dashboard' | 'create' | 'history' | 'guide' | 'editor';

interface TopBarProps {
  activeView: AppView;
  hasActiveModul: boolean;
  onNavigate: (view: AppView) => void;
}

export function TopBar({ activeView, hasActiveModul, onNavigate }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'dashboard', label: 'Beranda' },
    { id: 'create', label: 'Buat Modul' },
    { id: 'history', label: 'Riwayat Modul' },
    { id: 'guide', label: 'Panduan' },
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DCE6DF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="text-left font-display text-lg font-bold tracking-tight text-[#0B4631] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B4631]"
        >
          AI GENERATED LESSON PLAN
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B4631] ${
                  isActive
                    ? 'text-[#0B4631] font-semibold'
                    : 'text-slate-600 hover:text-[#0B4631]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#C49A2B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {hasActiveModul && activeView !== 'editor' ? (
            <button
              type="button"
              onClick={() => handleNav('editor')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B4631] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#073323] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4631]"
            >
              Buka Editor Aktif
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('create')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B4631] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#073323] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4631]"
            >
              Buat Modul Baru
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DCE6DF] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EAF3ED] text-[#0B4631] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {hasActiveModul && activeView !== 'editor' && (
              <button
                type="button"
                onClick={() => handleNav('editor')}
                className="mt-2 flex w-full items-center justify-center rounded-lg bg-[#0B4631] px-4 py-2.5 text-sm font-medium text-white"
              >
                Buka Editor Aktif
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
