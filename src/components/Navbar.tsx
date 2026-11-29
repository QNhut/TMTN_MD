import { Music, VolumeX } from 'lucide-react';
import { INVITATION_DATA } from '../data/invitationData';

interface NavbarProps {
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export function Navbar({ isMusicPlaying, onToggleMusic }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#E8B4C4]/12 bg-[#140E0A]/84 backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E8B4C4]/35 to-transparent"
      />
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-6 px-5 sm:px-8">
        {/* Zone 1: Minimal editorial wordmark */}
        <a
          href="#top"
          aria-label="Nguyễn Thị Mộng Diễm – Về đầu trang"
          className="group relative inline-flex items-center whitespace-nowrap shrink-0 py-1"
        >
          <span className="inline-block bg-gradient-to-r from-[#F7EDEA] via-[#F5F3F0] to-[#E8B4C4] bg-clip-text py-0.5 pr-1 font-serif italic text-[22px] sm:text-[25px] font-medium leading-[1.2] tracking-[0.02em] text-transparent drop-shadow-[0_2px_10px_rgba(232,180,196,0.18)] transition-all duration-200 group-hover:to-[#F7EDEA] group-hover:drop-shadow-[0_2px_14px_rgba(232,180,196,0.35)]">
            {INVITATION_DATA.brandMark}
          </span>
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-8 text-sm font-normal text-[#F5F3F0]/80"
        >
          {INVITATION_DATA.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F5F3F0] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#E8B4C4] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single utility action – ambient music toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={isMusicPlaying}
            aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className={`inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
              isMusicPlaying
                ? 'border-[#E8B4C4]/60 bg-[#9C2527]/35 text-[#F5F3F0]'
                : 'border-[#E8B4C4]/22 bg-transparent text-[#E8B4C4]/85 hover:border-[#E8B4C4]/50 hover:text-[#F5F3F0]'
            }`}
          >
            {isMusicPlaying ? (
              <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isMusicPlaying ? 'Đang phát' : 'Nhạc nền'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
