import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';

interface HeroSectionProps {
  reducedMotion: boolean;
  onSelectPhoto?: (photoIndex: number) => void;
}

export function HeroSection({ reducedMotion, onSelectPhoto }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const portrait = INVITATION_DATA.placeholders.portrait;
  const showPhoto = Boolean(portrait.imageUrl) && !imageFailed;

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative z-10 mx-auto w-full max-w-[1160px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24 lg:pt-16"
    >
      {/* Top poetic concept kicker */}
      <motion.p
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8 sm:mb-12 text-center text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#E8B4C4]/85"
      >
        {INVITATION_DATA.hero.kicker}
      </motion.p>

      {/* Main 2-column split on desktop; single column on mobile */}
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.22fr_0.78fr] lg:gap-14 xl:gap-16">
        {/* Left: Archival ivory photobooth portrait frame (3:2 ratio matching the real photo) */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-[540px] sm:max-w-[660px] lg:max-w-none"
        >
          <div className="group relative rounded-2xl border border-[#E8B4C4]/45 bg-[#F7EDEA] p-2.5 sm:p-3.5 pb-4 sm:pb-5 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85),0_0_40px_-14px_rgba(232,180,196,0.22)]">
            {showPhoto ? (
              <button
                type="button"
                onClick={() => onSelectPhoto?.(0)}
                aria-label="Phóng to ảnh chân dung tốt nghiệp của Nguyễn Thị Mộng Diễm"
                className="relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-xl border border-[#54251A]/15 bg-[#140E0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2527]"
              >
                <img
                  src={portrait.imageUrl!}
                  alt={portrait.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10"
                />
              </button>
            ) : (
              <div
                data-testid="hero-portrait-placeholder"
                className="relative flex aspect-[3/2] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-[#E8B4C4]/45 bg-[#FFFFFF] px-6 text-center text-[#54251A]"
              >
                <p className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#54251A]/85">
                  {portrait.desktopLabel}
                </p>
                <p className="mt-2.5 text-xs tracking-[0.14em] uppercase text-[#54251A]/55">
                  THAY ẢNH TẠI ĐÂY
                </p>
              </div>
            )}

            {/* Subtle archival print footer caption */}
            <div className="mt-3 flex items-center justify-between px-1.5 text-[11px] sm:text-xs text-[#54251A]/75">
              <span className="font-serif italic">Cuộc gọi từ bầu trời sao</span>
              <span className="tracking-[0.16em] uppercase text-[#54251A]/55">08 · 12 · 2026</span>
            </div>
          </div>
        </motion.div>

        {/* Right: Invitation typography & primary CTA */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center lg:items-start lg:text-left"
        >
          <p className="text-xs font-medium tracking-[0.26em] uppercase text-[#E8B4C4]/85">
            {INVITATION_DATA.hero.invitationLabel}
          </p>

          <h1
            id="hero-heading"
            className="mt-2 font-serif text-[clamp(2.65rem,4.8vw,3.9rem)] font-medium leading-[1.08] tracking-tight text-[#F5F3F0] [text-wrap:balance]"
          >
            <span className="sr-only">{INVITATION_DATA.hero.fullInvitationHeading} – </span>
            {INVITATION_DATA.hero.title}
          </h1>

          <p className="mt-4 font-serif text-[1.65rem] sm:text-[1.9rem] lg:text-[2rem] font-normal leading-snug text-[#F5F3F0]/95 [text-wrap:balance]">
            {INVITATION_DATA.hero.graduateName}
          </p>

          <div
            aria-hidden="true"
            className="my-7 h-px w-24 lg:w-full max-w-[260px] bg-[#E8B4C4]/28"
          />

          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E8B4C4]/85">
              {INVITATION_DATA.hero.timeLabel}
            </p>
            <p className="text-lg sm:text-xl font-medium tracking-wide text-[#F5F3F0]">
              {INVITATION_DATA.hero.dateLabel}
            </p>
            <p className="sr-only">{INVITATION_DATA.hero.fullDateTimeText}</p>
          </div>

          <div className="mt-8">
            <a
              href="#letter"
              className="btn-wine inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-medium tracking-wide whitespace-nowrap shrink-0"
            >
              <span>{INVITATION_DATA.hero.ctaLabel}</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </div>

      {/* Centered poetic tagline */}
      <motion.p
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mt-12 sm:mt-16 max-w-xl text-center font-serif italic text-base sm:text-lg leading-relaxed text-[#F5F3F0]/75 [text-wrap:balance]"
      >
        {INVITATION_DATA.hero.tagline}
      </motion.p>
    </section>
  );
}
