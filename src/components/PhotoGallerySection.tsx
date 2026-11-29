import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';
import { LilyCrest } from './LilyOrnament';

interface PhotoGallerySectionProps {
  reducedMotion: boolean;
  activePhotoIndex: number | null;
  onSelectPhoto: (index: number | null) => void;
}

export function PhotoGallerySection({
  reducedMotion,
  activePhotoIndex,
  onSelectPhoto,
}: PhotoGallerySectionProps) {
  const allPhotos = INVITATION_DATA.gallery.photos;
  const companionEntries = allPhotos
    .map((photo, fullIndex) => ({ photo, fullIndex }))
    .filter((item) => !item.photo.featuredInHero);

  const [leadMoment, secondMoment, thirdMoment] = companionEntries;

  useEffect(() => {
    if (activePhotoIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onSelectPhoto(null);
      } else if (event.key === 'ArrowRight') {
        onSelectPhoto((activePhotoIndex + 1) % allPhotos.length);
      } else if (event.key === 'ArrowLeft') {
        onSelectPhoto((activePhotoIndex - 1 + allPhotos.length) % allPhotos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex, allPhotos.length, onSelectPhoto]);

  const revealItem = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.46, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  const currentLightboxPhoto =
    activePhotoIndex !== null ? allPhotos[activePhotoIndex] ?? null : null;

  return (
    <>
      <section
        id="moments"
        aria-labelledby="moments-heading"
        className="relative z-10 mx-auto w-full max-w-[1160px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
      >
        {/* Poetic section intro */}
        <motion.div {...revealItem(0)} className="mx-auto mb-12 sm:mb-16 max-w-2xl text-center">
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#E8B4C4]/85">
            {INVITATION_DATA.gallery.eyebrow}
          </p>
          <h2
            id="moments-heading"
            className="mt-2.5 font-serif text-3xl sm:text-4xl font-normal text-[#F5F3F0] [text-wrap:balance]"
          >
            {INVITATION_DATA.gallery.heading}
          </h2>
          <p
            style={{ fontFamily: 'var(--font-letter)' }}
            className="mt-4 italic text-sm sm:text-base leading-relaxed text-[#F5F3F0]/75 [text-wrap:balance]"
          >
            {INVITATION_DATA.gallery.subtitle}
          </p>
        </motion.div>

        <div className="space-y-12 sm:space-y-16">
          {/* Chapter 01: Asymmetric Featured Editorial Spread (Mobile: Title -> Photo -> Story) */}
          {leadMoment && (
            <motion.article
              {...revealItem(0.06)}
              className="grid grid-cols-1 gap-y-5 lg:grid-cols-[1.28fr_0.72fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:gap-y-0"
            >
              {/* Title block: first on mobile, top half of right column on desktop */}
              <div className="flex flex-col items-start text-left lg:col-start-2 lg:row-start-2 lg:pl-2">
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#E8B4C4]/85">
                  {leadMoment.photo.chapter}
                </p>
                <h3
                  style={{ fontFamily: 'var(--font-letter)' }}
                  className="mt-2.5 italic text-2xl sm:text-[1.75rem] font-normal leading-snug text-[#F5F3F0] [text-wrap:balance]"
                >
                  “{leadMoment.photo.caption}”
                </h3>
              </div>

              {/* Photo block: middle on mobile, left column spanning full height on desktop */}
              <div className="group relative rounded-2xl border border-[#E8B4C4]/35 bg-[#F7EDEA] p-2.5 sm:p-3.5 pb-4 shadow-[0_26px_65px_-26px_rgba(0,0,0,0.85)] lg:col-start-1 lg:row-start-1 lg:row-span-4 lg:self-center">
                <button
                  type="button"
                  onClick={() => onSelectPhoto(leadMoment.fullIndex)}
                  aria-label={`Xem lớn ảnh: ${leadMoment.photo.caption}`}
                  className="relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-xl bg-[#140E0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2527]"
                >
                  <img
                    src={leadMoment.photo.src}
                    alt={leadMoment.photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#140E0A]/70 text-[#F5F3F0] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                </button>
                <div className="mt-3 flex items-center justify-between px-1.5 text-[11px] sm:text-xs text-[#54251A]/75">
                  <span style={{ fontFamily: 'var(--font-letter)' }} className="italic">
                    {leadMoment.photo.chapter}
                  </span>
                  <span className="tracking-[0.16em] uppercase text-[#54251A]/55">08 · 12 · 2026</span>
                </div>
              </div>

              {/* Story block: bottom on mobile, bottom half of right column on desktop */}
              <div className="flex flex-col items-start text-left lg:col-start-2 lg:row-start-3 lg:pl-2">
                <div aria-hidden="true" className="hidden lg:block my-5 h-px w-16 bg-[#E8B4C4]/35" />
                <p
                  style={{ fontFamily: 'var(--font-letter)' }}
                  className="text-[15px] sm:text-base leading-[1.9] text-[#F5F3F0]/80"
                >
                  {leadMoment.photo.story}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPhoto(0)}
                  className="hidden lg:inline-flex mt-6 min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#E8B4C4] underline-offset-4 transition-colors hover:text-[#F5F3F0] hover:underline"
                >
                  <span>Xem trọn vẹn khung hình</span>
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          )}

          {/* Chapters 02 & 03: Curated Staggered Companion Pair (Mobile: Title -> Photo -> Story) */}
          <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
            {[secondMoment, thirdMoment].filter(Boolean).map((entry, idx) => (
              <motion.figure
                key={entry.photo.id}
                {...revealItem(0.08 + idx * 0.08)}
                className={`group flex flex-col ${idx === 1 ? 'md:mt-12' : ''}`}
              >
                {/* Title: first on mobile, below photo on desktop */}
                <div className="order-1 md:order-2 mb-4 md:mb-0 md:mt-5 px-1 text-left">
                  <p className="md:hidden mb-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[#E8B4C4]/85">
                    {entry.photo.chapter}
                  </p>
                  <h3
                    style={{ fontFamily: 'var(--font-letter)' }}
                    className="italic text-2xl sm:text-[1.45rem] md:text-lg lg:text-xl font-normal leading-snug text-[#F5F3F0] [text-wrap:balance]"
                  >
                    “{entry.photo.caption}”
                  </h3>
                </div>

                {/* Photo: middle on mobile, top on desktop */}
                <div className="order-2 md:order-1 premium-card rounded-2xl border border-[#E8B4C4]/32 bg-[#F7EDEA] p-2.5 sm:p-3 pb-3.5 shadow-[0_24px_55px_-24px_rgba(0,0,0,0.82)]">
                  <button
                    type="button"
                    onClick={() => onSelectPhoto(entry.fullIndex)}
                    aria-label={`Xem lớn ảnh: ${entry.photo.caption}`}
                    className="relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-xl bg-[#140E0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2527]"
                  >
                    <img
                      src={entry.photo.src}
                      alt={entry.photo.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#140E0A]/70 text-[#F5F3F0] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="mt-2.5 flex items-center justify-between gap-2 px-1.5 text-[11px] text-[#54251A]/75">
                    <span style={{ fontFamily: 'var(--font-letter)' }} className="italic">
                      {entry.photo.chapter}
                    </span>
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#54251A]/55 whitespace-nowrap">
                      {entry.photo.stamp}
                    </span>
                  </div>
                </div>

                {/* Story: always below photo */}
                <figcaption className="order-3 mt-4 md:mt-2.5 px-1 text-left">
                  <p
                    style={{ fontFamily: 'var(--font-letter)' }}
                    className="text-sm sm:text-[15px] leading-[1.85] text-[#F5F3F0]/75"
                  >
                    {entry.photo.story}
                  </p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>

        {/* Quiet poetic footnote + mobile fullscreen gallery button at the bottom */}
        <motion.div
          {...revealItem(0.18)}
          className="mt-10 sm:mt-16 flex flex-col items-center text-center"
        >
          {allPhotos.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectPhoto(0)}
              className="lg:hidden mb-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#E8B4C4] underline-offset-4 transition-colors hover:text-[#F5F3F0] hover:underline"
            >
              <span>Xem trọn vẹn khung hình</span>
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <LilyCrest className="mb-3 h-6 w-24 text-[#E8B4C4]/55" />
          <p className="text-xs tracking-[0.12em] text-[#E8B4C4]/70">
            {INVITATION_DATA.gallery.lightboxHint}
          </p>
        </motion.div>
      </section>

      {/* Fullscreen Archival Lightbox */}
      <AnimatePresence>
        {currentLightboxPhoto && activePhotoIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={currentLightboxPhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onSelectPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0806]/92 p-4 sm:p-8 backdrop-blur-sm"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-4xl flex-col items-center"
            >
              {/* Top close bar */}
              <div className="mb-3 flex w-full items-center justify-between text-[#F5F3F0]">
                <p className="text-xs tracking-[0.2em] uppercase text-[#E8B4C4]/85 tabular-nums">
                  {activePhotoIndex + 1} / {allPhotos.length} · {currentLightboxPhoto.lightboxLabel}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPhoto(null)}
                  aria-label="Đóng xem ảnh"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E8B4C4]/35 bg-[#140E0A]/80 text-[#F5F3F0] transition-colors hover:border-[#E8B4C4] hover:bg-[#9C2527]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Photo frame */}
              <div className="relative w-full rounded-2xl border border-[#E8B4C4]/40 bg-[#F7EDEA] p-2.5 sm:p-4 shadow-2xl">
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-[#140E0A]">
                  <img
                    src={currentLightboxPhoto.src}
                    alt={currentLightboxPhoto.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="mt-3.5 px-2 text-left text-[#3D1E18]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      style={{ fontFamily: 'var(--font-letter)' }}
                      className="italic text-base sm:text-lg font-medium text-[#3D1E18]"
                    >
                      “{currentLightboxPhoto.caption}”
                    </p>
                    <p className="text-xs tracking-[0.16em] uppercase text-[#54251A]/60">
                      08 · 12 · 2026
                    </p>
                  </div>
                  <p
                    style={{ fontFamily: 'var(--font-letter)' }}
                    className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#54251A]/85"
                  >
                    {currentLightboxPhoto.story}
                  </p>
                </div>
              </div>

              {/* Prev / Next navigation */}
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectPhoto((activePhotoIndex - 1 + allPhotos.length) % allPhotos.length)
                  }
                  aria-label="Ảnh trước"
                  className="btn-outline-navy inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectPhoto((activePhotoIndex + 1) % allPhotos.length)}
                  aria-label="Ảnh tiếp theo"
                  className="btn-outline-navy inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium"
                >
                  <span>Sau</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
