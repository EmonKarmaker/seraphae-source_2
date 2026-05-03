import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import ferryDeck from '../assets/ferry-deck.jpg';
import ferryCabin from '../assets/ferry-cabin.jpg';
import ferryWake from '../assets/ferry-wake.jpg';

/**
 * ChapterAnchor (Chapter 9) — "Anchor" by Novo Amor
 *
 * Layout:
 *   Phase 1 (deck):  photo LEFT, interactive objects ON the photo,
 *                    found-line reveals RIGHT
 *   Phase 2 (cabin): photo RIGHT, text LEFT
 *   Phase 3 (wake):  photo CENTER full-screen, text overlay
 */

const HIDDEN_OBJECTS = [
  {
    id: 'milkshake',
    label: 'a strawberry milkshake',
    line: 'I wanted to share this with you.\none straw, two sips.',
    // Coordinates are within the LEFT photo column (50% wide)
    // x is % across the full screen (so for a left-half photo, x: 10..40 lands on photo)
    x: 22, y: 48,
    color: '#ffb0c8',
    icon: 'milkshake',
  },
  {
    id: 'lilies',
    label: 'a bouquet of lilies',
    line: 'these were for you.\nI picked white because they look like they are listening.',
    x: 16, y: 70,
    color: '#fffae8',
    icon: 'lilies',
  },
  {
    id: 'cake',
    label: 'red velvet cake. two forks.',
    line: 'two forks.\nI would have eaten the bigger half slowly\nto stay longer.',
    x: 32, y: 60,
    color: '#d83838',
    icon: 'cake',
  },
  {
    id: 'kiss',
    label: 'and then \u2014',
    line: 'and then I would have kissed you.',
    x: 38, y: 78,
    color: '#ffd0a0',
    icon: 'kiss',
  },
];

export default function ChapterAnchor({ onComplete }) {
  const [phase, setPhase] = useState('loading');
  const [imagesLoaded, setImagesLoaded] = useState({ deck: false, cabin: false, wake: false });
  const [foundObjects, setFoundObjects] = useState(new Set());
  const [activeReveal, setActiveReveal] = useState(null);

  useEffect(() => {
    [
      { key: 'deck', src: ferryDeck },
      { key: 'cabin', src: ferryCabin },
      { key: 'wake', src: ferryWake },
    ].forEach(({ key, src }) => {
      const img = new window.Image();
      img.onload = () => setImagesLoaded((s) => ({ ...s, [key]: true }));
      img.onerror = () => setImagesLoaded((s) => ({ ...s, [key]: true }));
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (phase === 'loading' && imagesLoaded.deck && imagesLoaded.cabin && imagesLoaded.wake) {
      setPhase('intro');
    }
  }, [imagesLoaded, phase]);

  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('deck'), 9000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'deck' && foundObjects.size === HIDDEN_OBJECTS.length && !activeReveal) {
      const t = setTimeout(() => setPhase('cabin'), 5000);
      return () => clearTimeout(t);
    }
  }, [foundObjects.size, phase, activeReveal]);

  useEffect(() => {
    if (phase === 'cabin') {
      const t = setTimeout(() => setPhase('wake'), 12000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'wake') {
      const t = setTimeout(() => setPhase('end'), 12000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleObjectClick = (obj) => {
    if (foundObjects.has(obj.id)) return;
    setFoundObjects((s) => new Set(s).add(obj.id));
    setActiveReveal(obj);
  };

  const handleDismissReveal = () => setActiveReveal(null);

  return (
    <div className="page-stage" style={{ background: '#070a0e', overflow: 'hidden' }}>
      {phase === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-serif italic text-stone-500 text-sm tracking-widest">
            casting off...
          </p>
        </div>
      )}

      {/* INTRO */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* DECK SCENE — photo LEFT, text RIGHT */}
      {(phase === 'deck' || phase === 'intro') && imagesLoaded.deck && (
        <DeckScene
          isActive={phase === 'deck'}
          foundObjects={foundObjects}
          onObjectClick={handleObjectClick}
          activeReveal={activeReveal}
          onDismissReveal={handleDismissReveal}
        />
      )}

      {/* CABIN SCENE — photo RIGHT, text LEFT */}
      <AnimatePresence>
        {phase === 'cabin' && <CabinScene />}
      </AnimatePresence>

      {/* WAKE SCENE — photo full CENTER */}
      <AnimatePresence>
        {phase === 'wake' && <WakeScene />}
      </AnimatePresence>

      {/* END */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ── INTRO ───────────────────────────────────────────────────────
function IntroOverlay() {
  const lines = [
    { text: 'I had a date in my head for us.', delay: 0.5 },
    { text: 'small. simple. specific.', delay: 2.4 },
    { text: 'a milkshake. lilies. red velvet cake.', delay: 4.5 },
    { text: 'and then a kiss.', delay: 6.5, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(7,10,14,0.96)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.bold ? 'text-stone-50 text-2xl md:text-3xl pt-2' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(180,200,220,0.25), 0 0 36px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── DECK SCENE — photo LEFT, prose RIGHT ───────────────────────
function DeckScene({ isActive, foundObjects, onObjectClick, activeReveal, onDismissReveal }) {
  return (
    <>
      {/* Photo on the LEFT half (50% width, full height) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 4, ease: 'easeOut' }}
        className="absolute top-0 bottom-0 left-0"
        style={{
          width: '50%',
          backgroundImage: `url(${ferryDeck})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.78) saturate(0.85)',
        }}
      />

      {/* Soft cool wash on the photo */}
      <div
        className="absolute top-0 bottom-0 left-0 pointer-events-none z-[1]"
        style={{
          width: '50%',
          background: 'linear-gradient(180deg, rgba(20,40,60,0.2) 0%, rgba(10,20,30,0.3) 100%)',
          mixBlendMode: 'multiply',
        }}
      />

      {/* Soft fade between photo and right text panel */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none z-[2]"
        style={{
          left: '40%',
          width: '20%',
          background: 'linear-gradient(90deg, transparent 0%, rgba(7,10,14,0.4) 50%, rgba(7,10,14,1) 100%)',
        }}
      />

      {/* RIGHT TEXT PANEL */}
      <DeckTextPanel
        isActive={isActive}
        foundObjects={foundObjects}
        activeReveal={activeReveal}
      />

      {/* Hidden objects on the LEFT photo */}
      {isActive && HIDDEN_OBJECTS.map((obj) => (
        <HiddenObject
          key={obj.id}
          obj={obj}
          isFound={foundObjects.has(obj.id)}
          onClick={() => onObjectClick(obj)}
        />
      ))}

      {/* Active reveal modal — full screen */}
      <AnimatePresence>
        {activeReveal && (
          <RevealModal obj={activeReveal} onDismiss={onDismissReveal} />
        )}
      </AnimatePresence>
    </>
  );
}

// ── DECK TEXT PANEL — right side ──────────────────────────────
function DeckTextPanel({ isActive, foundObjects, activeReveal }) {
  const allFound = foundObjects.size === HIDDEN_OBJECTS.length;
  return (
    <div
      className="absolute top-0 bottom-0 right-0 z-[5] flex items-center justify-center px-8 md:px-12"
      style={{ width: '50%' }}
    >
      <div className="max-w-md w-full">
        {/* Hint at top of the panel */}
        {isActive && foundObjects.size === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2.5, delay: 0.5 }}
            className="mb-8"
          >
            <p
              className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase mb-4"
            >
              — the things I wanted to bring you —
            </p>
            <p
              className="font-serif italic text-stone-200 text-lg md:text-xl leading-relaxed"
            >
              find each one on the deck.
            </p>
          </motion.div>
        )}

        {/* Counter */}
        {isActive && foundObjects.size > 0 && !allFound && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ duration: 1 }}
            className="mb-8"
          >
            <p className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase">
              {foundObjects.size} / {HIDDEN_OBJECTS.length} found
            </p>
          </motion.div>
        )}

        {/* Found items list - each appears as it's discovered */}
        <div className="space-y-4">
          <AnimatePresence>
            {HIDDEN_OBJECTS.filter((obj) => foundObjects.has(obj.id)).map((obj, i) => (
              <motion.div
                key={obj.id}
                initial={{ opacity: 0, x: 20, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-start gap-3"
              >
                <div
                  className="rounded-full mt-2 flex-shrink-0"
                  style={{
                    width: '8px',
                    height: '8px',
                    background: obj.color,
                    boxShadow: `0 0 12px 2px ${obj.color}88`,
                  }}
                />
                <p
                  className="font-serif italic text-stone-100 text-base md:text-lg leading-relaxed"
                  style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
                >
                  {obj.label}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Final dream line */}
        {allFound && !activeReveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 3, delay: 1 }}
            className="mt-12 pt-8 border-t border-stone-700/50"
          >
            <p
              className="font-serif italic text-stone-50 text-xl md:text-2xl leading-relaxed"
              style={{ textShadow: '0 0 20px rgba(255,200,140,0.3)' }}
            >
              it was a dream.
              <br />
              it stayed a dream.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ── HIDDEN OBJECT — glowing dot on the photo ──────────────────
function HiddenObject({ obj, isFound, onClick }) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    let raf;
    const start = Date.now();
    const tick = () => {
      setTime((Date.now() - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pulse = 0.5 + Math.sin(time * 1.5 + obj.x) * 0.15;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={isFound ? { opacity: 0.3, scale: 0.7 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 1.5, ease: 'easeOut' }}
      className="absolute z-20"
      style={{
        left: `${obj.x}%`,
        top: `${obj.y}%`,
        transform: 'translate(-50%, -50%)',
        cursor: isFound ? 'default' : 'pointer',
        pointerEvents: isFound ? 'none' : 'auto',
      }}
      onClick={onClick}
    >
      <div
        className="absolute rounded-full"
        style={{
          left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80px',
          height: '80px',
          background: `radial-gradient(circle, ${obj.color}55 0%, ${obj.color}22 40%, transparent 80%)`,
          filter: 'blur(8px)',
          opacity: pulse,
        }}
      />
      <div
        className="rounded-full"
        style={{
          width: '18px',
          height: '18px',
          background: `radial-gradient(circle, ${obj.color} 0%, ${obj.color}aa 50%, ${obj.color}33 100%)`,
          boxShadow: `0 0 20px 6px ${obj.color}88, 0 0 40px 12px ${obj.color}44`,
        }}
      />
    </motion.div>
  );
}

// ── REVEAL MODAL ──────────────────────────────────────────────
function RevealModal({ obj, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      className="absolute inset-0 z-50 flex items-center justify-center px-6"
      style={{ background: 'rgba(7,10,14,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-xl"
      >
        <div className="mb-8 flex justify-center">
          <ObjectIcon iconType={obj.icon} color={obj.color} />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 1.2, delay: 0.5 }}
          className="font-mono text-[10px] tracking-[0.4em] text-stone-300 uppercase mb-4"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          {obj.label}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.6, delay: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-50 text-xl md:text-2xl leading-relaxed whitespace-pre-line"
          style={{ textShadow: `0 0 20px rgba(0,0,0,0.95), 0 0 40px ${obj.color}40` }}
        >
          {obj.line}
        </motion.p>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 1.5, delay: 3 }}
          onClick={onDismiss}
          whileHover={{ opacity: 1 }}
          className="mt-12 font-mono text-[11px] tracking-[0.4em] text-stone-100 transition-opacity"
        >
          NEXT →
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ── OBJECT ICONS ──────────────────────────────────────────────
function ObjectIcon({ iconType, color }) {
  const size = 110;
  if (iconType === 'milkshake') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <defs>
          <radialGradient id="ms-glass" cx="0.5" cy="0.4" r="0.6">
            <stop offset="0%" stopColor="rgba(255,200,220,0.9)" />
            <stop offset="100%" stopColor="rgba(255,160,190,0.5)" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill={color} opacity="0.15" filter="blur(12px)" />
        <path d="M 30 30 L 35 80 L 65 80 L 70 30 Z" fill="url(#ms-glass)" stroke={color} strokeWidth="1.5" />
        <ellipse cx="50" cy="32" rx="20" ry="6" fill="#fff5f5" />
        <ellipse cx="50" cy="29" rx="18" ry="5" fill="#fff" opacity="0.9" />
        <circle cx="55" cy="24" r="4" fill="#d83838" />
        <line x1="55" y1="20" x2="55" y2="14" stroke="#5a3818" strokeWidth="1" />
        <line x1="42" y1="22" x2="40" y2="56" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <line x1="42" y1="22" x2="40" y2="56" stroke="#ff80a0" strokeWidth="1" strokeLinecap="round" strokeDasharray="3 2" />
      </svg>
    );
  }
  if (iconType === 'lilies') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill={color} opacity="0.15" filter="blur(12px)" />
        {[
          { cx: 35, cy: 35 },
          { cx: 65, cy: 32 },
          { cx: 50, cy: 50 },
        ].map((f, i) => (
          <g key={i} transform={`translate(${f.cx}, ${f.cy})`}>
            {[0, 72, 144, 216, 288].map((angle, j) => (
              <ellipse key={j} cx="0" cy="-7" rx="4" ry="9"
                fill="#fff8e8" stroke="#e8d8b0" strokeWidth="0.5" transform={`rotate(${angle})`} />
            ))}
            <circle cx="0" cy="0" r="2" fill="#d8a040" />
          </g>
        ))}
        <path d="M 35 42 Q 40 60, 45 80" stroke="#3a6a3a" strokeWidth="1.5" fill="none" />
        <path d="M 65 39 Q 60 60, 55 80" stroke="#3a6a3a" strokeWidth="1.5" fill="none" />
        <path d="M 50 57 Q 50 70, 50 82" stroke="#3a6a3a" strokeWidth="1.5" fill="none" />
        <ellipse cx="42" cy="68" rx="6" ry="2" fill="#3a6a3a" transform="rotate(-30 42 68)" />
        <ellipse cx="58" cy="68" rx="6" ry="2" fill="#3a6a3a" transform="rotate(30 58 68)" />
        <rect x="42" y="78" width="16" height="6" fill="#f0e8d8" stroke="#a08868" strokeWidth="0.5" />
      </svg>
    );
  }
  if (iconType === 'cake') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill={color} opacity="0.15" filter="blur(12px)" />
        <ellipse cx="50" cy="78" rx="40" ry="6" fill="#e8e8e8" stroke="#888" strokeWidth="0.5" />
        <path d="M 25 55 L 50 35 L 75 55 L 72 75 L 28 75 Z" fill="#a02530" stroke="#5a1010" strokeWidth="1" />
        <line x1="25" y1="62" x2="75" y2="62" stroke="#fff5f5" strokeWidth="2" />
        <line x1="25" y1="68" x2="75" y2="68" stroke="#fff5f5" strokeWidth="2" />
        <path d="M 25 55 Q 35 50, 50 52 Q 65 50, 75 55" fill="#fff8f0" stroke="#e8c8c0" strokeWidth="0.5" />
        <circle cx="35" cy="60" r="1" fill="#5a1010" />
        <circle cx="55" cy="65" r="1" fill="#5a1010" />
        <circle cx="65" cy="58" r="1" fill="#5a1010" />
        <g transform="translate(8, 75)">
          <line x1="0" y1="0" x2="0" y2="-25" stroke="#aaa" strokeWidth="1.5" />
          <line x1="-2" y1="-25" x2="-2" y2="-32" stroke="#aaa" strokeWidth="1" />
          <line x1="0" y1="-25" x2="0" y2="-32" stroke="#aaa" strokeWidth="1" />
          <line x1="2" y1="-25" x2="2" y2="-32" stroke="#aaa" strokeWidth="1" />
        </g>
        <g transform="translate(92, 75)">
          <line x1="0" y1="0" x2="0" y2="-25" stroke="#aaa" strokeWidth="1.5" />
          <line x1="-2" y1="-25" x2="-2" y2="-32" stroke="#aaa" strokeWidth="1" />
          <line x1="0" y1="-25" x2="0" y2="-32" stroke="#aaa" strokeWidth="1" />
          <line x1="2" y1="-25" x2="2" y2="-32" stroke="#aaa" strokeWidth="1" />
        </g>
      </svg>
    );
  }
  if (iconType === 'kiss') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill={color} opacity="0.2" filter="blur(14px)" />
        <circle cx="40" cy="50" r="14" fill="rgba(255,200,160,0.6)" filter="blur(4px)" />
        <circle cx="60" cy="50" r="14" fill="rgba(255,200,160,0.6)" filter="blur(4px)" />
        <circle cx="42" cy="50" r="6" fill="rgba(255,220,180,0.9)" />
        <circle cx="58" cy="50" r="6" fill="rgba(255,220,180,0.9)" />
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          const r = 28;
          return (
            <circle key={i}
              cx={50 + Math.cos(angle) * r}
              cy={50 + Math.sin(angle) * r}
              r="1.2"
              fill="rgba(255,200,160,0.6)" />
          );
        })}
      </svg>
    );
  }
  return null;
}

// ── CABIN SCENE — photo RIGHT, text LEFT ───────────────────────
function CabinScene() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-20"
    >
      {/* Photo on the RIGHT */}
      <div
        className="absolute top-0 bottom-0 right-0"
        style={{
          width: '50%',
          backgroundImage: `url(${ferryCabin})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.7) saturate(0.85)',
        }}
      />

      {/* Cool wash on photo */}
      <div
        className="absolute top-0 bottom-0 right-0 pointer-events-none"
        style={{
          width: '50%',
          background: 'linear-gradient(180deg, rgba(20,40,60,0.25) 0%, rgba(10,20,30,0.4) 100%)',
          mixBlendMode: 'multiply',
        }}
      />

      {/* Soft fade between text and photo */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none"
        style={{
          left: '40%',
          width: '20%',
          background: 'linear-gradient(270deg, transparent 0%, rgba(7,10,14,0.4) 50%, rgba(7,10,14,1) 100%)',
        }}
      />

      {/* Text on the LEFT */}
      <div className="absolute top-0 bottom-0 left-0 z-10 flex items-center justify-center px-8 md:px-12"
           style={{ width: '50%' }}>
        <div className="max-w-md w-full">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ duration: 1.5, delay: 1 }}
            className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase mb-6"
          >
            — every crossing —
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: 2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-xl md:text-2xl leading-relaxed mb-3"
            style={{ textShadow: '0 0 20px rgba(0,0,0,0.95)' }}
          >
            I sat here many times.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: 4.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-50 text-xl md:text-2xl leading-relaxed"
            style={{ textShadow: '0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(180,200,220,0.3)' }}
          >
            I always saved the window seat for you.
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

// ── WAKE SCENE — photo CENTER full, text overlay ──────────────
function WakeScene() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-20"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${ferryWake})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.8) saturate(0.85)',
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(20,40,60,0.2) 0%, rgba(10,20,30,0.3) 100%)',
          mixBlendMode: 'multiply',
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <div className="absolute inset-0 z-10 flex items-end justify-center px-6 pb-32">
        <div className="text-center max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.5, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-xl md:text-2xl leading-relaxed"
            style={{ textShadow: '0 0 20px rgba(0,0,0,0.95)' }}
          >
            the boat keeps moving.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.5, delay: 4, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-50 text-xl md:text-2xl leading-relaxed mt-3"
            style={{ textShadow: '0 0 20px rgba(0,0,0,0.95)' }}
          >
            I keep looking back.
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

// ── END SCREEN ────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 8500);
    return () => clearTimeout(t);
  }, []);

  const lines = [
    { text: 'it was a dream.', delay: 1.2 },
    { text: 'it stayed a dream.', delay: 3.2 },
    { text: 'I am still anchored there.', delay: 5.5, accent: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(7,10,14,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.accent ? 'text-stone-50 text-2xl md:text-3xl pt-4' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{
              textShadow: line.accent
                ? '0 0 22px rgba(180,200,240,0.35), 0 0 44px rgba(180,200,240,0.15)'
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
