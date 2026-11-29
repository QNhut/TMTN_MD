import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { INVITATION_DATA } from './data/invitationData';
import { AmbientMusicController } from './utils/ambientMusic';
import { parseRecipientGroup } from './utils/rsvpValidation';
import { StarfieldBackground } from './components/StarfieldBackground';
import { EnvelopeOpening } from './components/EnvelopeOpening';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { GraduationLetter } from './components/GraduationLetter';
import { PhotoGallerySection } from './components/PhotoGallerySection';
import { EventInfoSection } from './components/EventInfoSection';
import { RsvpSection } from './components/RsvpSection';
import { FooterSection } from './components/FooterSection';

function getInitialSearchParams(): { autostart: boolean; recipientGroup: ReturnType<typeof parseRecipientGroup> } {
  if (typeof window === 'undefined') {
    return { autostart: false, recipientGroup: 'default' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    autostart: params.get('autostart') === '1',
    recipientGroup: parseRecipientGroup(params.get('for') ?? params.get('to')),
  };
}

export default function App() {
  const initialParams = useMemo(() => getInitialSearchParams(), []);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState<boolean>(initialParams.autostart);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const musicControllerRef = useRef<AmbientMusicController | null>(null);
  const userMutedRef = useRef(false);

  const tryStartMusic = async () => {
    if (userMutedRef.current) return;
    const controller = musicControllerRef.current;
    if (!controller || controller.isPlaying()) return;
    const started = await controller.play();
    if (started) {
      setIsMusicPlaying(true);
    }
  };

  useEffect(() => {
    const controller = new AmbientMusicController(INVITATION_DATA.audio.customAudioUrl);
    musicControllerRef.current = controller;

    // Attempt autoplay immediately; if browser requires a user gesture, start on first interaction
    const handleFirstInteraction = (event: Event) => {
      if (userMutedRef.current || controller.isPlaying()) return;
      if (
        event.target instanceof Element &&
        event.target.closest('button[aria-pressed]')
      ) {
        return;
      }
      void controller.play().then((started) => {
        if (started) {
          setIsMusicPlaying(true);
          window.removeEventListener('pointerdown', handleFirstInteraction);
          window.removeEventListener('keydown', handleFirstInteraction);
        }
      });
    };

    void controller.play().then((started) => {
      if (started) {
        setIsMusicPlaying(true);
      } else {
        window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
        window.addEventListener('keydown', handleFirstInteraction);
      }
    });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      controller.dispose();
      musicControllerRef.current = null;
    };
  }, []);

  const handleToggleMusic = async () => {
    const controller = musicControllerRef.current;
    if (!controller) return;
    const playing = await controller.toggle();
    userMutedRef.current = !playing;
    setIsMusicPlaying(playing);
  };

  return (
    <div className="relative min-h-screen w-full text-[#F5F3F0]">
      {/* Fixed starry sky, burgundy glow, parallax stars, subtle film grain */}
      <StarfieldBackground reducedMotion={prefersReducedMotion} />

      <AnimatePresence mode="wait">
        {!isEnvelopeOpened ? (
          <EnvelopeOpening
            key="envelope-opening"
            reducedMotion={prefersReducedMotion}
            onOpenStart={() => {
              void tryStartMusic();
            }}
            onOpened={() => {
              setIsEnvelopeOpened(true);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        ) : (
          <motion.div
            key="invitation-main"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex min-h-screen flex-col"
          >
            <Navbar
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={() => {
                void handleToggleMusic();
              }}
            />

            <main className="flex-1">
              <HeroSection
                reducedMotion={prefersReducedMotion}
                onSelectPhoto={(index) => setActivePhotoIndex(index)}
              />
              <GraduationLetter
                recipientGroup={initialParams.recipientGroup}
                reducedMotion={prefersReducedMotion}
              />
              <PhotoGallerySection
                reducedMotion={prefersReducedMotion}
                activePhotoIndex={activePhotoIndex}
                onSelectPhoto={setActivePhotoIndex}
              />
              <EventInfoSection reducedMotion={prefersReducedMotion} />
              <RsvpSection reducedMotion={prefersReducedMotion} />
            </main>

            <FooterSection reducedMotion={prefersReducedMotion} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
