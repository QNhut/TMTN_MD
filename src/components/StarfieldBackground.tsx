import { useMemo } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface StarPoint {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  tint: 'pearl' | 'blush' | 'warm';
  layer: 'far' | 'near';
}

interface DustMote {
  id: number;
  leftPct: number;
  topPct: number;
  size: number;
  duration: number;
  delay: number;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateStars(): StarPoint[] {
  const rand = mulberry32(20261208);
  const stars: StarPoint[] = [];

  // Distributed smoothly across the full document height (0..100%)
  for (let i = 0; i < 110; i += 1) {
    const isNear = i % 3 === 0;
    const tintRoll = rand();
    const tint: StarPoint['tint'] =
      tintRoll > 0.7 ? 'blush' : tintRoll > 0.35 ? 'pearl' : 'warm';

    stars.push({
      id: i,
      x: Number((rand() * 100).toFixed(2)),
      y: Number((rand() * 100).toFixed(2)),
      size: isNear
        ? Number((1.7 + rand() * 1.4).toFixed(2))
        : Number((1.0 + rand() * 0.9).toFixed(2)),
      duration: Number((3.5 + rand() * 1.5).toFixed(2)),
      delay: Number((rand() * 4.2).toFixed(2)),
      tint,
      layer: isNear ? 'near' : 'far',
    });
  }

  return stars;
}

const FLOATING_MOTES: DustMote[] = [
  { id: 1, leftPct: 7, topPct: 12, size: 12, duration: 9.5, delay: 0.4 },
  { id: 2, leftPct: 92, topPct: 16, size: 14, duration: 11, delay: 1.2 },
  { id: 3, leftPct: 6, topPct: 44, size: 11, duration: 10.2, delay: 2.1 },
  { id: 4, leftPct: 93, topPct: 52, size: 13, duration: 12, delay: 0.8 },
  { id: 5, leftPct: 10, topPct: 76, size: 11, duration: 10.6, delay: 1.7 },
  { id: 6, leftPct: 89, topPct: 88, size: 12, duration: 11.4, delay: 2.6 },
];

interface StarfieldBackgroundProps {
  reducedMotion: boolean;
}

/**
 * Full-document starry sky with burgundy celestial glow, subtle scroll parallax,
 * twinkling stars, and floating petal dust spanning Hero through Footer.
 */
export function StarfieldBackground({ reducedMotion }: StarfieldBackgroundProps) {
  const stars = useMemo(() => generateStars(), []);
  const farStars = useMemo(() => stars.filter((s) => s.layer === 'far'), [stars]);
  const nearStars = useMemo(() => stars.filter((s) => s.layer === 'near'), [stars]);

  const { scrollYProgress } = useScroll();
  const farParallaxY = useTransform(scrollYProgress, [0, 1], ['0px', '-64px']);
  const nearParallaxY = useTransform(scrollYProgress, [0, 1], ['0px', '-128px']);

  const colorForTint = (tint: StarPoint['tint']) => {
    if (tint === 'blush') return '#E8B4C4';
    if (tint === 'warm') return '#F7EDEA';
    return '#F5F3F0';
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden celestial-backdrop"
    >
      {/* Far parallax starfield spanning entire page height */}
      <motion.div
        style={reducedMotion ? undefined : { y: farParallaxY }}
        className="absolute inset-x-0 -top-16 -bottom-32"
      >
        {farStars.map((star) => (
          <span
            key={star.id}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: colorForTint(star.tint),
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            }}
            className={`absolute rounded-full ${reducedMotion ? 'opacity-45' : 'animate-star-twinkle'}`}
          />
        ))}
      </motion.div>

      {/* Near parallax starfield with subtle soft glow */}
      <motion.div
        style={reducedMotion ? undefined : { y: nearParallaxY }}
        className="absolute inset-x-0 -top-24 -bottom-44"
      >
        {nearStars.map((star) => (
          <span
            key={star.id}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: colorForTint(star.tint),
              boxShadow:
                star.tint === 'blush'
                  ? '0 0 7px rgba(232, 180, 196, 0.55)'
                  : '0 0 5px rgba(245, 243, 240, 0.42)',
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            }}
            className={`absolute rounded-full ${reducedMotion ? 'opacity-55' : 'animate-star-twinkle'}`}
          />
        ))}
      </motion.div>

      {/* Subtle peripheral floating petal silhouettes */}
      {!reducedMotion &&
        FLOATING_MOTES.map((mote) => (
          <svg
            key={mote.id}
            viewBox="0 0 24 36"
            fill="none"
            style={{
              left: `${mote.leftPct}%`,
              top: `${mote.topPct}%`,
              width: `${mote.size}px`,
              height: `${Math.round(mote.size * 1.45)}px`,
              animationDuration: `${mote.duration}s`,
              animationDelay: `${mote.delay}s`,
            }}
            className="animate-float-drift absolute text-[#E8B4C4]/40 hidden sm:block"
          >
            <path
              d="M12 2C17 9 19.5 17 16.5 26C14.5 31 12 34 12 34C12 34 9.5 31 7.5 26C4.5 17 7 9 12 2Z"
              fill="currentColor"
            />
          </svg>
        ))}

      {/* Subtle lightweight film grain & edge vignette */}
      <div className="absolute inset-0 film-grain-layer" />
      <div className="fixed inset-0 vignette-overlay" />
    </div>
  );
}
