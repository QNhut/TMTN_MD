import { motion } from 'motion/react';
import { INVITATION_DATA, type RecipientGroupKey } from '../data/invitationData';
import { LilyCornerOrnament, LilyCrest } from './LilyOrnament';

interface GraduationLetterProps {
  recipientGroup: RecipientGroupKey;
  reducedMotion: boolean;
}

/**
 * Timeless centered letterpress stationery card:
 * Pure editorial typography in Lora & Playfair Display with balanced line measure,
 * generous cotton-paper breathing room, and zero distracting boxes or indents.
 */
export function GraduationLetter({ recipientGroup, reducedMotion }: GraduationLetterProps) {
  const copy =
    INVITATION_DATA.letter.variants[recipientGroup] ?? INVITATION_DATA.letter.variants.default;

  const revealProps = (delayIndex: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: {
            duration: 0.45,
            delay: delayIndex * 0.08,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <section
      id="letter"
      aria-labelledby="letter-heading"
      className="relative z-10 mx-auto w-full max-w-[1160px] scroll-mt-20 px-4 py-14 sm:px-8 sm:py-24"
    >
      <div className="mb-8 text-center">
        <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#E8B4C4]/85">
          {INVITATION_DATA.letter.eyebrow}
        </p>
        <h2 id="letter-heading" className="sr-only">
          Thư mời tốt nghiệp từ Nguyễn Thị Mộng Diễm
        </h2>
      </div>

      {/* Ivory fine-cotton stationery sheet */}
      <motion.article
        {...revealProps(0)}
        className="ivory-paper-texture relative mx-auto w-full max-w-[720px] overflow-hidden rounded-2xl p-2.5 sm:p-5 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.88)]"
      >
        {/* Soft botanical lily ornaments tucked cleanly in opposite corners */}
        <LilyCornerOrnament className="pointer-events-none absolute top-2 right-2 h-14 w-14 sm:h-24 sm:w-24 text-[#9C2527]/16 rotate-[76deg]" />
        <LilyCornerOrnament className="pointer-events-none absolute bottom-2 left-2 h-14 w-14 sm:h-24 sm:w-24 text-[#9C2527]/18 -rotate-[104deg]" />

        {/* Classic double-hairline stationery border */}
        <div
          style={{ fontFamily: 'var(--font-letter)' }}
          className="relative rounded-xl border border-[#9C2527]/20 px-5 py-9 sm:px-14 sm:py-16 md:px-16 md:py-[72px] text-[#2E1B16]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[9px] border border-[#9C2527]/10"
          />

          {/* Centered minimal crest & single-line dateline */}
          <motion.header
            {...revealProps(1)}
            className="relative flex flex-col items-center text-center"
          >
            <LilyCrest className="h-5 sm:h-6 w-24 sm:w-28 text-[#9C2527]/60" />
            <p className="mt-2.5 font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.22em] uppercase text-[#54251A]/60 whitespace-nowrap">
              {INVITATION_DATA.letter.dateline}
            </p>
          </motion.header>

          {/* Left-aligned on mobile for clean line breaks; centered stationery on desktop */}
          <div className="relative mx-auto mt-7 sm:mt-11 max-w-[48ch] text-left sm:text-center">
            <motion.p
              {...revealProps(2)}
              className="font-serif italic text-[1.4rem] sm:text-[1.85rem] font-normal leading-snug text-[#7D1E20]"
            >
              {copy.salutation}
            </motion.p>

            <div className="mt-5 sm:mt-9 space-y-4 sm:space-y-7">
              {copy.paragraphs.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  {...revealProps(idx + 3)}
                  className="text-[15px] sm:text-[17px] font-normal leading-[1.88] sm:leading-[2.05] tracking-[0.005em] text-[#35201B]/92 [text-wrap:pretty]"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            {/* Minimal hairline pause & natural signature */}
            <motion.footer
              {...revealProps(copy.paragraphs.length + 3)}
              className="mt-8 sm:mt-12 flex flex-col items-end text-right sm:items-center sm:text-center"
            >
              <div
                aria-hidden="true"
                className="mb-5 sm:mb-7 h-px w-16 bg-gradient-to-r from-transparent via-[#9C2527]/30 to-transparent"
              />
              <p className="italic text-[14px] sm:text-[15.5px] text-[#54251A]/75">
                {copy.closing}
              </p>
              <p className="mt-1.5 sm:mt-2 font-serif italic text-[1.85rem] sm:text-[2.45rem] font-normal leading-tight tracking-[0.015em] text-[#9C2527]">
                {copy.signature}
              </p>
            </motion.footer>
          </div>
        </div>
      </motion.article>
    </section>
  );
}
