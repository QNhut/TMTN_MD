import { motion } from 'motion/react';

interface IconProps {
  className?: string;
}

export function StarSparkIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Minimal botanical pink lily line-art ornament evoking the pink lily bouquet
 * from the graduation inspiration photos.
 */
export function LilyCornerOrnament({ className = 'w-16 h-16' }: IconProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Main curved stem */}
      <path
        d="M12 68C22 54 34 42 50 28"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* Delicate lily petals */}
      <path
        d="M46 31C44 21 51 12 62 10C60 21 55 29 46 31Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M47 32C55 27 65 28 72 35C63 39 54 38 47 32Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path
        d="M44 29C37 22 36 13 42 6C47 13 48 22 44 29Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Stamen accents */}
      <path
        d="M48 30L58 20M49 31L62 25"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="59" cy="19" r="1.4" fill="currentColor" opacity="0.8" />
      <circle cx="63" cy="25" r="1.4" fill="currentColor" opacity="0.8" />
      {/* Small side leaf */}
      <path
        d="M27 52C21 48 18 41 20 34C26 38 29 44 27 52Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M31 48C38 49 44 53 47 60C40 59 34 55 31 48Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.06"
      />
    </svg>
  );
}

/**
 * Centered minimal lily & star crest for the footer and letter header.
 */
export function LilyCrest({ className = 'w-28 h-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 140 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line x1="6" y1="18" x2="48" y2="18" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />
      <line x1="92" y1="18" x2="134" y2="18" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />
      {/* Center lily bloom */}
      <path
        d="M70 6C73.5 11.5 73.5 16.5 70 22C66.5 16.5 66.5 11.5 70 6Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M70 21C75.5 17 81.5 17.5 85.5 22C80 25 74 24.5 70 21Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M70 21C64.5 17 58.5 17.5 54.5 22C60 25 66 24.5 70 21Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <circle cx="70" cy="24.5" r="1.4" fill="currentColor" opacity="0.85" />
      <circle cx="51" cy="18" r="1.1" fill="currentColor" opacity="0.55" />
      <circle cx="89" cy="18" r="1.1" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

interface PetalSpec {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  driftX: number;
  rotateEnd: number;
  scale: number;
}

const CELEBRATION_PETALS: PetalSpec[] = [
  { id: 1, leftPct: 12, delay: 0.02, duration: 1.55, driftX: 24, rotateEnd: 65, scale: 0.9 },
  { id: 2, leftPct: 22, delay: 0.12, duration: 1.68, driftX: -28, rotateEnd: -75, scale: 1.05 },
  { id: 3, leftPct: 33, delay: 0.05, duration: 1.5, driftX: 18, rotateEnd: 50, scale: 0.85 },
  { id: 4, leftPct: 44, delay: 0.18, duration: 1.62, driftX: -22, rotateEnd: -60, scale: 1.1 },
  { id: 5, leftPct: 56, delay: 0.04, duration: 1.72, driftX: 30, rotateEnd: 85, scale: 0.95 },
  { id: 6, leftPct: 67, delay: 0.14, duration: 1.58, driftX: -16, rotateEnd: -55, scale: 1.0 },
  { id: 7, leftPct: 78, delay: 0.08, duration: 1.66, driftX: 20, rotateEnd: 70, scale: 0.88 },
  { id: 8, leftPct: 88, delay: 0.16, duration: 1.54, driftX: -24, rotateEnd: -68, scale: 0.96 },
  { id: 9, leftPct: 28, delay: 0.22, duration: 1.52, driftX: 14, rotateEnd: 45, scale: 0.78 },
  { id: 10, leftPct: 61, delay: 0.2, duration: 1.56, driftX: -18, rotateEnd: -50, scale: 0.82 },
];

interface FallingLilyPetalsProps {
  active: boolean;
  reducedMotion: boolean;
}

/**
 * Celebratory soft pink lily petals falling gently for <= 1.8s on confirmed RSVP.
 */
export function FallingLilyPetals({ active, reducedMotion }: FallingLilyPetalsProps) {
  if (!active || reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      {CELEBRATION_PETALS.map((petal) => (
        <motion.svg
          key={petal.id}
          viewBox="0 0 24 36"
          fill="none"
          initial={{ y: -28, x: 0, opacity: 0, rotate: 0, scale: petal.scale }}
          animate={{
            y: 340,
            x: petal.driftX,
            opacity: [0, 0.92, 0.85, 0],
            rotate: petal.rotateEnd,
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ left: `${petal.leftPct}%` }}
          className="absolute top-0 w-4 h-6 text-[#E8B4C4]"
        >
          <path
            d="M12 2C17 9 20 17 17 26C15 31 12 34 12 34C12 34 9 31 7 26C4 17 7 9 12 2Z"
            fill="currentColor"
            fillOpacity="0.82"
          />
          <path
            d="M12 6C13.2 13 13 21 12 30"
            stroke="#F7EDEA"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
        </motion.svg>
      ))}
    </div>
  );
}
