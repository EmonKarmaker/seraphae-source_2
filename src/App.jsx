import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHAPTERS, TOTAL_CHAPTERS } from './chapters.js';
import { useAudioManager } from './hooks/useAudioManager.js';
import { useKeyboardNav } from './hooks/useKeyboardNav.js';
import EntranceGate from './components/EntranceGate.jsx';
import NavOverlay from './components/NavOverlay.jsx';
import ChapterTitle from './chapters/ChapterTitle.jsx';
import ChapterTwoLights from './chapters/ChapterTwoLights.jsx';
import ChapterGaleLagJa from './chapters/ChapterGaleLagJa.jsx';
import ChapterTimeInABottle from './chapters/ChapterTimeInABottle.jsx';
import ChapterAshtami from './chapters/ChapterAshtami.jsx';
import ChapterTomarJonno from './chapters/ChapterTomarJonno.jsx';
import ChapterHeavenly from './chapters/ChapterHeavenly.jsx';
import ChapterBeggin from './chapters/ChapterBeggin.jsx';
import ChapterAnchor from './chapters/ChapterAnchor.jsx';
import ChapterDoICrossYourMind from './chapters/ChapterDoICrossYourMind.jsx';
import ChapterEchoes from './chapters/ChapterEchoes.jsx';
import ChapterOneMoreCup from './chapters/ChapterOneMoreCup.jsx';
import ChapterLastGoodbye from './chapters/ChapterLastGoodbye.jsx';
import ChapterPlaceholder from './chapters/ChapterPlaceholder.jsx';

const CHAPTER_COMPONENTS = {
  ChapterTitle,
  ChapterTwoLights,
  ChapterGaleLagJa,
  ChapterTimeInABottle,
  ChapterAshtami,
  ChapterTomarJonno,
  ChapterHeavenly,
  ChapterBeggin,
  ChapterAnchor,
  ChapterDoICrossYourMind,
  ChapterEchoes,
  ChapterOneMoreCup,
  ChapterLastGoodbye,
  ChapterPlaceholder,
};

export default function App() {
  const [entered, setEntered] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const transitionLockRef = useRef(false);

  const chapter = CHAPTERS[chapterIndex];

  // Audio manager
  const { isMuted, toggleMute } = useAudioManager({
    audioUrl: entered ? chapter.audioUrl : null,
    isPlaying: entered && !isPaused,
    onEnded: () => {
      // Auto-advance when song ends
      if (!isPaused && !transitionLockRef.current) {
        goNext();
      }
    },
  });

  const goNext = useCallback(() => {
    if (transitionLockRef.current) return;
    if (chapterIndex >= TOTAL_CHAPTERS - 1) return;
    transitionLockRef.current = true;
    setTransitioning(true);
    setTimeout(() => {
      setChapterIndex((i) => Math.min(i + 1, TOTAL_CHAPTERS - 1));
      setTimeout(() => {
        setTransitioning(false);
        transitionLockRef.current = false;
      }, 400);
    }, 600);
  }, [chapterIndex]);

  const goPrev = useCallback(() => {
    if (transitionLockRef.current) return;
    if (chapterIndex <= 0) return;
    transitionLockRef.current = true;
    setTransitioning(true);
    setTimeout(() => {
      setChapterIndex((i) => Math.max(i - 1, 0));
      setTimeout(() => {
        setTransitioning(false);
        transitionLockRef.current = false;
      }, 400);
    }, 600);
  }, [chapterIndex]);

  const togglePause = useCallback(() => setIsPaused((p) => !p), []);

  // Keyboard
  useKeyboardNav({
    enabled: entered,
    onNext: goNext,
    onPrev: goPrev,
    onTogglePause: togglePause,
    onToggleMute: toggleMute,
  });

  // Pick the right component
  const ChapterComponent = CHAPTER_COMPONENTS[chapter.component] || ChapterPlaceholder;

  return (
    <div className="vignette">
      <AnimatePresence>
        {!entered && <EntranceGate onEnter={() => setEntered(true)} />}
      </AnimatePresence>

      {entered && (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={chapter.id}
              initial={{ opacity: 0, filter: 'blur(20px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(20px)' }}
              transition={{
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="page-stage"
            >
              <ChapterComponent
                chapter={chapter}
                onComplete={goNext}
              />
            </motion.div>
          </AnimatePresence>

          {/* Black flash overlay during transition */}
          <AnimatePresence>
            {transitioning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="fixed inset-0 z-[55] bg-black pointer-events-none"
              />
            )}
          </AnimatePresence>

          <NavOverlay
            chapterIndex={chapterIndex}
            totalChapters={TOTAL_CHAPTERS}
            onPrev={goPrev}
            onNext={goNext}
            isPaused={isPaused}
            onTogglePause={togglePause}
            isMuted={isMuted}
            onToggleMute={toggleMute}
            songTitle={chapter.songTitle}
            songArtist={chapter.songArtist}
          />
        </>
      )}
    </div>
  );
}
