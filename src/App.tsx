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
import { preloadProtectedImages } from './components/ProtectedImage';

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
    // Tải trước 4 ảnh nền ngay khi màn hình phong bì xuất hiện để mở thiệp là hiện tức thì
    preloadProtectedImages(INVITATION_DATA.gallery.photos.map((photo) => photo.src));
  }, []);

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

  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    };

    const handleCopyOrCut = (event: ClipboardEvent) => {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    };

    const handleDragStart = (event: DragEvent) => {
      event.preventDefault();
    };

    const handleSelectStart = (event: Event) => {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F12') {
        event.preventDefault();
        return;
      }
      if (isEditableTarget(event.target)) return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && ['i', 'j', 'c'].includes(key)) {
        event.preventDefault();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && ['c', 'a', 's', 'u', 'p'].includes(key)) {
        event.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('keydown', handleKeyDown);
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
