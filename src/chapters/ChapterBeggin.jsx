import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import begginImage from '../assets/beggin.jpg';

/**
 * ChapterBeggin (Chapter 8) — "Beggin'" by Måneskin
 *
 * The Match in the Dark.
 * - Small framed photo at top-center.
 * - Dark space below contains hidden apology lines.
 * - Cursor is a small flame; moving it reveals nearby lines.
 * - Once a line is revealed, it stays visible.
 * - The CENTRAL apology is revealed line-by-line as she sweeps the flame across it.
 * - When all lines found, end screen.
 */

// Hidden lines scattered in the dark space.
// Each line has a position (in % of viewport width/height).
// Order: short ones around the edges, central apology in the main reading area below the photo.
const HIDDEN_LINES = [
  // Surrounding short apologies — placed around the central apology
  { id: 'top1',  text: 'I am sorry if my voice ever sounded sharp.',           x: 18, y: 38, size: 'small' },
  { id: 'top2',  text: 'I am sorry if you ever felt small in any sentence of mine.', x: 82, y: 40, size: 'small' },
  { id: 'side1', text: 'I am sorry for any tone I did not notice I was using.', x: 14, y: 72, size: 'small' },
  { id: 'side2', text: 'I am sorry for the silences I let happen.',             x: 86, y: 75, size: 'small' },
  { id: 'bot1',  text: 'I am sorry if you waited for a reply that came late.', x: 20, y: 88, size: 'small' },
  { id: 'bot2',  text: 'I am sorry for not asking how my words landed.',        x: 80, y: 90, size: 'small' },

  // Central apology — placed in the middle reading column, below photo, multiple lines
  { id: 'c1', text: 'I want to apologize for the thing I said the other day.', x: 50, y: 44, size: 'central' },
  { id: 'c2', text: 'I told you that your intelligence pulled at me.',         x: 50, y: 51, size: 'central' },
  { id: 'c3', text: 'I used a word that came out wrong.',                       x: 50, y: 57, size: 'central' },
  { id: 'c4', text: 'I meant: I am drawn to you completely, mind first.',     x: 50, y: 63, size: 'central' },
  { id: 'c5', text: 'the word I chose flattened it. it made it sound like a body thing.', x: 50, y: 70, size: 'central' },
  { id: 'c6', text: 'that is not what I meant.',                                x: 50, y: 77, size: 'central-accent' },
  { id: 'c7', text: 'your mind is the most attractive thing about you.',       x: 50, y: 83, size: 'central' },
  { id: 'c8', text: 'you are my favorite mind.',                                x: 50, y: 92, size: 'central-accent' },
];

const TOTAL = HIDDEN_LINES.length;

export default function ChapterBeggin({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> ritual -> end
  const [revealed, setRevealed] = useState(new Set());
  const [cursor, setCursor] = useState({ x: -1000, y: -1000, visible: false });
  const stageRef = useRef(null);

  // Auto-advance from intro
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('ritual'), 8500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Track cursor and reveal nearby lines
  useEffect(() => {
    if (phase !== 'ritual') return;
    const handleMove = (e) => {
      let cx, cy;
      if (e.touches && e.touches[0]) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else {
        cx = e.clientX;
        cy = e.clientY;
      }
      const xPct = (cx / window.innerWidth) * 100;
      const yPct = (cy / window.innerHeight) * 100;
      setCursor({ x: xPct, y: yPct, visible: true });

      // Check distance to each unrevealed line
      HIDDEN_LINES.forEach((line) => {
        if (revealed.has(line.id)) return;
        const dx = xPct - line.x;
        const dy = yPct - line.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        // Reveal if within ~7% of viewport
        if (dist < 7) {
          setRevealed((prev) => {
            const next = new Set(prev);
            next.add(line.id);
            return next;
          });
        }
      });
    };

    const handleLeave = () => setCursor((c) => ({ ...c, visible: false }));

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchstart', handleMove);
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchstart', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [phase, revealed]);

  // When all lines found, advance to end after a short pause
  useEffect(() => {
    if (phase === 'ritual' && revealed.size >= TOTAL) {
      const t = setTimeout(() => setPhase('end'), 6000);
      return () => clearTimeout(t);
    }
  }, [revealed.size, phase]);

  return (
    <div
      ref={stageRef}
      className="page-stage"
      style={{
        background: '#070504',
        overflow: 'hidden',
        cursor: phase === 'ritual' ? 'none' : 'default',
      }}
    >
      {/* Framed photo at top center — small and contained */}
      {phase !== 'end' && <FramedPhoto revealed={revealed.size} />}

      {/* Hidden text field (only during ritual) */}
      {phase === 'ritual' && (
        <HiddenTextField
          cursor={cursor}
          revealed={revealed}
        />
      )}

      {/* The flame cursor (only during ritual) */}
      {phase === 'ritual' && cursor.visible && <FlameCursor cursor={cursor} />}

      {/* INTRO */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* Hint and counter during ritual */}
      {phase === 'ritual' && (
        <RitualUI revealedCount={revealed.size} total={TOTAL} />
      )}

      {/* END */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ── FRAMED PHOTO at top center ─────────────────────────────────
function FramedPhoto({ revealed }) {
  // The photo glows more as more apologies are revealed
  const glowIntensity = 0.2 + Math.min(revealed / TOTAL, 1) * 0.5;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 3, delay: 0.5 }}
      className="absolute z-[3] pointer-events-none"
      style={{
        top: '6%',
        left: '50%',
        transform: 'translateX(-50%) rotate(-1deg)',
        width: 'min(180px, 32vw)',
      }}
    >
      {/* Glow halo behind frame */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: '-30px',
          background: `radial-gradient(ellipse, rgba(255,200,140,${glowIntensity}) 0%, rgba(255,180,100,${glowIntensity * 0.4}) 40%, transparent 80%)`,
          filter: 'blur(20px)',
          transition: 'background 2s',
        }}
      />

      <div
        style={{
          padding: '6px 6px 16px 6px',
          background: '#f0e8d8',
          boxShadow: `0 12px 30px rgba(0,0,0,0.85), 0 0 ${30 + revealed * 4}px rgba(255,180,120,${glowIntensity})`,
          transition: 'box-shadow 2s',
        }}
      >
        <div
          style={{
            aspectRatio: '720 / 666',
            backgroundImage: `url(${begginImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: `brightness(${0.6 + glowIntensity * 0.6}) saturate(0.85)`,
            transition: 'filter 2s',
          }}
        />
        <p
          className="font-serif italic text-stone-700 text-center mt-1"
          style={{ fontSize: '9px', letterSpacing: '0.05em' }}
        >
          this is exactly where I want to be.
        </p>
      </div>
    </motion.div>
  );
}

// ── INTRO OVERLAY ──────────────────────────────────────────────
function IntroOverlay() {
  const lines = [
    { text: 'I said something to you the other day.', delay: 0.5 },
    { text: 'I meant it as a compliment.', delay: 2.6 },
    { text: 'It came out as something else.', delay: 4.5 },
    { text: 'I am sorry.', delay: 6.5, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(7,5,4,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-5">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.bold ? 'text-stone-50 text-2xl md:text-3xl' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── RITUAL UI — counter + hint ─────────────────────────────────
function RitualUI({ revealedCount, total }) {
  return (
    <>
      {/* Hint at start, fades after a few seconds */}
      {revealedCount === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.55, 0.55, 0] }}
          transition={{ duration: 11, times: [0, 0.1, 0.85, 1] }}
          className="absolute top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-6"
        >
          <p
            className="font-serif italic text-stone-300 text-base text-center"
            style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
          >
            move your cursor across the dark.
            <br />
            <span className="text-stone-400 text-sm">
              the words are hidden until you light them.
            </span>
          </p>
        </motion.div>
      )}

      {/* Counter bottom-right */}
      <div className="absolute bottom-8 right-8 z-30 pointer-events-none">
        <p
          className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase opacity-70"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          {revealedCount} / {total} found
        </p>
      </div>
    </>
  );
}

// ── HIDDEN TEXT FIELD ──────────────────────────────────────────
function HiddenTextField({ cursor, revealed }) {
  return (
    <div className="absolute inset-0 z-[5] pointer-events-none">
      {HIDDEN_LINES.map((line) => {
        const isRevealed = revealed.has(line.id);
        // Compute proximity to cursor (for "almost-revealed" glow)
        let proximity = 0;
        if (cursor.visible) {
          const dx = cursor.x - line.x;
          const dy = cursor.y - line.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          proximity = Math.max(0, 1 - dist / 12);
        }

        // Determine size styling
        const isCentral = line.size === 'central' || line.size === 'central-accent';
        const isAccent = line.size === 'central-accent';
        const sizeClasses = isAccent
          ? 'text-xl md:text-2xl text-stone-50'
          : isCentral
          ? 'text-base md:text-lg text-stone-200'
          : 'text-sm md:text-base text-stone-300';

        return (
          <div
            key={line.id}
            className="absolute"
            style={{
              left: `${line.x}%`,
              top: `${line.y}%`,
              transform: 'translate(-50%, -50%)',
              width: isCentral ? 'min(620px, 80vw)' : 'min(280px, 38vw)',
              textAlign: 'center',
            }}
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{
                opacity: isRevealed ? 0.95 : proximity * 0.15,
                y: isRevealed ? 0 : 4,
                filter: isRevealed ? 'blur(0px)' : 'blur(2px)',
              }}
              transition={{ duration: isRevealed ? 1.2 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`font-serif italic ${sizeClasses} leading-relaxed`}
              style={{
                textShadow: isRevealed
                  ? `0 0 16px rgba(0,0,0,0.95), 0 0 32px rgba(255,200,140,${isAccent ? 0.4 : 0.25})`
                  : '0 0 8px rgba(0,0,0,0.95)',
              }}
            >
              {line.text}
            </motion.p>
          </div>
        );
      })}
    </div>
  );
}

// ── FLAME CURSOR ───────────────────────────────────────────────
function FlameCursor({ cursor }) {
  return (
    <div
      className="fixed pointer-events-none z-[100]"
      style={{
        left: `${cursor.x}%`,
        top: `${cursor.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Outer warm glow */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '180px',
          height: '180px',
          background:
            'radial-gradient(circle, rgba(255,200,140,0.25) 0%, rgba(255,170,80,0.12) 30%, rgba(255,170,80,0.04) 60%, transparent 90%)',
          filter: 'blur(8px)',
        }}
      />
      {/* Mid glow */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '70px',
          height: '70px',
          background:
            'radial-gradient(circle, rgba(255,220,160,0.6) 0%, rgba(255,180,80,0.3) 50%, transparent 90%)',
          filter: 'blur(4px)',
        }}
      />
      {/* Inner flame */}
      <motion.div
        animate={{
          scale: [1, 1.1, 0.95, 1.05, 1],
          rotate: [0, 2, -2, 1, 0],
        }}
        transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
        style={{
          width: '14px',
          height: '20px',
          background:
            'radial-gradient(ellipse at 50% 80%, #fff080 0%, #ffaa30 30%, #ff5020 60%, transparent 100%)',
          borderRadius: '50% 50% 30% 30% / 70% 70% 30% 30%',
          boxShadow: '0 0 16px 4px rgba(255,180,80,0.85)',
          transform: 'translateY(-4px)',
        }}
      />
    </div>
  );
}

// ── END SCREEN ─────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 11000);
    return () => clearTimeout(t);
  }, []);

  const lines = [
    { text: 'I cannot take back what I said.', delay: 1.5 },
    { text: 'I cannot prove I meant it gently.', delay: 3.5 },
    { text: 'I can only stay here, on my knees,', delay: 5.5 },
    { text: 'until you are tired of looking at me.', delay: 7 },
    { text: '\u2014 I am sorry, Seraphae.', delay: 9.5, accent: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(7,5,4,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-5">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.accent ? 'text-stone-50 text-2xl md:text-3xl pt-6' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{
              textShadow: line.accent
                ? '0 0 22px rgba(255,200,150,0.35), 0 0 44px rgba(255,200,150,0.15)'
                : '0 0 16px rgba(0,0,0,0.95)',
            }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>

      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            className="mt-24 font-mono text-[11px] tracking-[0.4em] text-stone-300 hover:text-stone-100 transition-colors pointer-events-auto"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
