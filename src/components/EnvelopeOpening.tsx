import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';
import { LilyCrest, StarSparkIcon } from './LilyOrnament';

interface EnvelopeOpeningProps {
  onOpenStart?: () => void;
  onOpened: () => void;
  reducedMotion: boolean;
}

export function EnvelopeOpening({ onOpenStart, onOpened, reducedMotion }: EnvelopeOpeningProps) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'fading'>('sealed');
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const completeImmediately = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    onOpened();
  };

  const handleOpen = () => {
    onOpenStart?.();

    if (phase !== 'sealed') {
      completeImmediately();
      return;
    }

    if (reducedMotion) {
      completeImmediately();
      return;
    }

    setPhase('opening');
    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, 950);
    const doneTimer = window.setTimeout(() => {
      completeImmediately();
    }, 1320);

    timersRef.current.push(fadeTimer, doneTimer);
  };

  return (
    <motion.section
      aria-label="Màn hình mở phong bì thiệp mời"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'fading' ? 0 : 1, scale: phase === 'fading' ? 1.025 : 1 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => {
        if (phase !== 'sealed') {
          completeImmediately();
        }
      }}
      className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-5 py-12"
    >
      <div className="flex w-full max-w-[440px] flex-col items-center text-center">
        {/* Eyebrow invitation copy */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 sm:mb-10 flex flex-col items-center"
        >
          <StarSparkIcon className="mb-3 h-4 w-4 text-[#E8B4C4]" />
          <p className="font-serif text-2xl sm:text-[1.85rem] font-normal tracking-wide text-[#F5F3F0] [text-wrap:balance]">
            {INVITATION_DATA.envelope.eyebrow}
          </p>
          <p className="mt-2.5 text-xs tracking-[0.2em] uppercase text-[#E8B4C4]/80">
            {INVITATION_DATA.envelope.subtitle}
          </p>
        </motion.div>

        {/* 3D Interactive Vintage Envelope */}
        <div className="envelope-scene relative w-full max-w-[360px] sm:max-w-[410px] pt-10">
          <div className="relative mx-auto aspect-[4/2.65] w-full">
            {/* Soft blush ambient glow beneath envelope */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-[#54251A]/40 blur-2xl"
            />

            {/* Envelope back interior */}
            <div className="absolute inset-0 overflow-hidden rounded-xl border border-[#E8B4C4]/30 bg-[#3B1913] shadow-[0_26px_60px_-18px_rgba(0,0,0,0.78)]" />

            {/* Rising ivory invitation card inside the envelope */}
            <motion.div
              aria-hidden="true"
              initial={{ y: 28, opacity: 0 }}
              animate={
                phase === 'sealed'
                  ? { y: 24, opacity: 0.08 }
                  : { y: -56, opacity: 1 }
              }
              transition={{
                duration: 0.85,
                delay: phase === 'sealed' ? 0 : 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="ivory-paper-texture absolute inset-x-4 top-3 bottom-4 z-10 flex flex-col items-center justify-center rounded-lg border border-[#E8B4C4]/70 px-5 py-4 text-center shadow-lg"
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded border border-[#9C2527]/18 px-3 py-2">
                <LilyCrest className="mb-1.5 h-5 w-20 text-[#9C2527]/65" />
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#54251A]/80">
                  Thiệp Mời Tốt Nghiệp
                </p>
                <p className="mt-1 font-serif text-lg sm:text-xl font-medium text-[#140E0A]">
                  {INVITATION_DATA.hero.graduateName}
                </p>
                <p className="mt-1 text-[11px] tracking-[0.14em] text-[#54251A]/75">
                  08 · 12 · 2026
                </p>
              </div>
            </motion.div>

            {/* Front envelope side & bottom folds clipped cleanly to rounded-xl */}
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl">
              <svg
                viewBox="0 0 400 265"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-full w-full"
              >
                {/* Left side fold */}
                <polygon points="0,0 198,136 0,265" fill="#F3E5E1" />
                {/* Right side fold */}
                <polygon points="400,0 202,136 400,265" fill="#EFE0DC" />
                {/* Bottom fold */}
                <polygon points="0,265 200,122 400,265" fill="#F7EDEA" />
                {/* Fine stationery seam lines */}
                <polyline
                  points="0,265 200,122 400,265"
                  fill="none"
                  stroke="#D9B7B2"
                  strokeWidth="1.2"
                />
                <line x1="0" y1="0" x2="180" y2="124" stroke="#E2C7C2" strokeWidth="1" />
                <line x1="400" y1="0" x2="220" y2="124" stroke="#E2C7C2" strokeWidth="1" />
              </svg>
            </div>

            {/* 3D Top Flap (0deg -> -165deg, 900ms ease-in-out) with rounded top corners */}
            <motion.div
              aria-hidden="true"
              initial={{ rotateX: 0 }}
              animate={{ rotateX: phase === 'sealed' ? 0 : -165 }}
              transition={{ duration: 0.9, ease: [0.45, 0, 0.55, 1] }}
              style={{ zIndex: phase === 'sealed' ? 30 : 5 }}
              className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[56%] overflow-hidden rounded-t-xl"
            >
              <svg
                viewBox="0 0 400 150"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(20,14,10,0.22)]"
              >
                <path
                  d="M0,10 Q0,0 12,0 L388,0 Q400,0 400,10 L200,144 Z"
                  fill="#F7EDEA"
                  stroke="#D9B7B2"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            {/* Wine-red wax seal on flap apex */}
            <motion.button
              type="button"
              onClick={handleOpen}
              aria-label="Mở phong bì thiệp mời tốt nghiệp"
              initial={{ opacity: 1, scale: 1 }}
              animate={
                phase === 'sealed'
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.72 }
              }
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="absolute left-1/2 top-[49%] z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E8B4C4]/50 bg-[#9C2527] text-[#F7EDEA] shadow-[0_8px_20px_rgba(20,14,10,0.5)] transition-transform duration-150 hover:scale-105 hover:bg-[#B33235] active:scale-95"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8B4C4]/45 font-serif text-sm font-medium tracking-wider">
                {INVITATION_DATA.envelope.monogram}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Primary CTA button */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={handleOpen}
            className="btn-wine inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full px-9 py-3 text-sm font-medium tracking-wide whitespace-nowrap shrink-0"
          >
            {phase === 'sealed' ? INVITATION_DATA.envelope.openButtonLabel : 'Đang mở thiệp...'}
          </button>

          {phase !== 'sealed' && (
            <button
              type="button"
              onClick={completeImmediately}
              className="text-xs text-[#E8B4C4]/80 underline-offset-4 hover:text-[#F5F3F0] hover:underline"
            >
              {INVITATION_DATA.envelope.skipHint}
            </button>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
