import { motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';
import { LilyCrest } from './LilyOrnament';

interface FooterSectionProps {
  reducedMotion: boolean;
}

export function FooterSection({ reducedMotion }: FooterSectionProps) {
  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <footer className="relative z-10 mx-auto w-full max-w-[1160px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
      <div className="border-t border-[#E8B4C4]/20 pt-14 sm:pt-16 text-center">
        <motion.div {...revealProps} className="mx-auto flex max-w-xl flex-col items-center">
          <LilyCrest className="mb-6 h-7 w-28 text-[#E8B4C4]/65" />

          <p className="text-sm sm:text-base font-normal leading-relaxed text-[#F5F3F0]/82 [text-wrap:balance]">
            {INVITATION_DATA.footer.line1}
          </p>

          <p className="mt-4 font-serif text-3xl sm:text-4xl font-normal text-[#E8B4C4]">
            {INVITATION_DATA.footer.line2}
          </p>

          <p className="mt-8 text-[11px] font-medium tracking-[0.26em] uppercase text-[#F5F3F0]/55">
            {INVITATION_DATA.footer.signature}
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
