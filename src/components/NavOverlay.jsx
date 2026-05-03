import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function NavOverlay({
  chapterIndex,
  totalChapters,
  onPrev,
  onNext,
  isPaused,
  onTogglePause,
  isMuted,
  onToggleMute,
  songTitle,
  songArtist,
  visible = true,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen failed:', err);
    }
  };

  if (!visible) return null;

  return (
    <>
      {/* Top-left: chapter indicator + song info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1.2 }}
        className="fixed top-6 left-6 z-[60] text-stone-400 font-mono text-xs tracking-widest pointer-events-none select-none"
      >
        <div className="opacity-60">
          {String(chapterIndex + 1).padStart(2, '0')} / {String(totalChapters).padStart(2, '0')}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={songTitle}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.5, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.8 }}
            className="mt-2 italic font-serif text-[11px] not-italic"
          >
            ♪ {songTitle} <span className="opacity-60">— {songArtist}</span>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Top-right: pause + mute + fullscreen */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1.2 }}
        className="fixed top-6 right-6 z-[60] flex gap-3"
      >
        <button
          onClick={onTogglePause}
          className="text-stone-400 hover:text-stone-100 transition-colors text-xs font-mono tracking-widest opacity-60 hover:opacity-100"
          aria-label={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? 'RESUME' : 'STAY'}
        </button>
        <button
          onClick={onToggleMute}
          className="text-stone-400 hover:text-stone-100 transition-colors text-xs font-mono tracking-widest opacity-60 hover:opacity-100"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? 'SOUND ON' : 'SOUND OFF'}
        </button>
        <button
          onClick={toggleFullscreen}
          className="text-stone-400 hover:text-stone-100 transition-colors text-xs font-mono tracking-widest opacity-60 hover:opacity-100"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? 'EXIT FULL' : 'FULLSCREEN'}
        </button>
      </motion.div>

      {/* Bottom: prev / next */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1.5 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-8"
      >
        <button
          onClick={onPrev}
          disabled={chapterIndex === 0}
          className="text-stone-400 hover:text-stone-100 transition-colors text-xs font-mono tracking-widest opacity-50 hover:opacity-100 disabled:opacity-20 disabled:cursor-not-allowed"
        >
          ← PREV
        </button>
        <span className="text-stone-500 font-mono text-[10px] tracking-widest opacity-40">
          ◆
        </span>
        <button
          onClick={onNext}
          disabled={chapterIndex >= totalChapters - 1}
          className="text-stone-400 hover:text-stone-100 transition-colors text-xs font-mono tracking-widest opacity-50 hover:opacity-100 disabled:opacity-20 disabled:cursor-not-allowed"
        >
          NEXT →
        </button>
      </motion.div>

      {/* Bottom-right: keyboard hint, fades after a few seconds */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0.5, 0] }}
        transition={{ duration: 8, times: [0, 0.15, 0.7, 1], delay: 3 }}
        className="fixed bottom-6 right-6 z-[60] text-stone-500 font-mono text-[10px] tracking-widest pointer-events-none select-none"
      >
        ← → · space · M · F
      </motion.div>
    </>
  );
}
