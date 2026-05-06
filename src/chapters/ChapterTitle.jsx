import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * ChapterTitle (Chapter 1) — "Seraphae"
 *
 * A dark Swedish village seen only by lanternlight.
 * The cursor is a lantern. As the user moves, parts of the hand-drawn map are
 * revealed. Hovering over points of interest reveals literary fragments.
 * Lingering on the hidden frozen footprint dissolves the world into snowfall
 * and reveals the title "SERAPHAE".
 */

const POINTS_OF_INTEREST = [
  // Coordinates are in % of viewport (x, y), with a hover radius
  { id: 'chapel', x: 50, y: 28, r: 7, text: 'where vows are sworn and broken in the same breath' },
  { id: 'lake', x: 25, y: 72, r: 9, text: 'she said the ice remembers everything the water forgets' },
  { id: 'forest', x: 78, y: 55, r: 9, text: 'the trees know my name in a language I never taught them' },
  { id: 'window', x: 38, y: 50, r: 5, text: "someone is still awake. it isn't her." },
  { id: 'raven', x: 64, y: 40, r: 4, text: "messengers don't ask what they carry" },
  { id: 'bridge', x: 55, y: 64, r: 5, text: 'I crossed it once. I have not crossed back.' },
  { id: 'graveyard', x: 60, y: 22, r: 5, text: 'not all who are buried here are dead' },
  { id: 'boat', x: 18, y: 80, r: 5, text: 'she left the oars. she meant to return.' },
  { id: 'smoke', x: 82, y: 25, r: 5, text: 'somewhere a fire is being kept for no one' },
  // The hidden trigger
  { id: 'footprint', x: 33, y: 65, r: 4, text: 'follow.', isTrigger: true },
];

export default function ChapterTitle({ onComplete }) {
  const stageRef = useRef(null);
  const [pointer, setPointer] = useState({ x: -500, y: -500, active: false });
  const [activePOI, setActivePOI] = useState(null);
  const [discovered, setDiscovered] = useState(new Set());
  const [triggered, setTriggered] = useState(false);
  const [titleRevealed, setTitleRevealed] = useState(false);
  const triggerStartRef = useRef(null);

  // Cursor tracking
  useEffect(() => {
    const handleMove = (e) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPointer({ x, y, active: true });
    };
    const handleLeave = () => setPointer((p) => ({ ...p, active: false }));
    const handleTouch = (e) => {
      if (e.touches[0]) {
        const stage = stageRef.current;
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const x = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
        const y = ((e.touches[0].clientY - rect.top) / rect.height) * 100;
        setPointer({ x, y, active: true });
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', handleLeave);
    window.addEventListener('touchmove', handleTouch);
    window.addEventListener('touchstart', handleTouch);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, []);

  // Detect which POI is being hovered (in lantern light)
  useEffect(() => {
    if (!pointer.active || triggered) return;
    let found = null;
    for (const poi of POINTS_OF_INTEREST) {
      const dx = pointer.x - poi.x;
      const dy = pointer.y - poi.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < poi.r) {
        found = poi;
        break;
      }
    }
    setActivePOI(found?.id || null);
    if (found) {
      setDiscovered((prev) => new Set(prev).add(found.id));
    }
  }, [pointer, triggered]);

  // Linger detection on the hidden trigger
  useEffect(() => {
    if (triggered) return;
    if (activePOI === 'footprint') {
      if (!triggerStartRef.current) {
        triggerStartRef.current = Date.now();
      }
      const checkInterval = setInterval(() => {
        if (activePOI === 'footprint' && triggerStartRef.current) {
          const elapsed = Date.now() - triggerStartRef.current;
          if (elapsed > 1800) {
            setTriggered(true);
            clearInterval(checkInterval);
          }
        }
      }, 100);
      return () => clearInterval(checkInterval);
    } else {
      triggerStartRef.current = null;
    }
  }, [activePOI, triggered]);

  // After trigger, reveal title after a beat
  useEffect(() => {
    if (triggered) {
      const t = setTimeout(() => setTitleRevealed(true), 2500);
      return () => clearTimeout(t);
    }
  }, [triggered]);

  // Lantern light radius (in vw/vh units roughly)
  const lanternRadius = 22; // % of viewport, adjusted by triggered state
  const radiusActual = triggered ? 200 : lanternRadius;

  return (
    <div
      ref={stageRef}
      className={`page-stage ${triggered ? '' : 'lantern-cursor'}`}
      style={{
        background:
          'radial-gradient(ellipse at center, #0a0805 0%, #050302 100%)',
      }}
    >
      {/* The hidden map layer — visible only through lantern */}
      <SwedishVillageMap pointer={pointer} radius={radiusActual} triggered={triggered} />

      {/* Snow particles after trigger */}
      <AnimatePresence>
        {triggered && <SnowDissolve />}
      </AnimatePresence>

      {/* Whisper text near lantern when over a POI */}
      <AnimatePresence>
        {activePOI && !triggered && (
          <WhisperText
            key={activePOI}
            text={POINTS_OF_INTEREST.find((p) => p.id === activePOI)?.text}
            pointer={pointer}
            isTrigger={activePOI === 'footprint'}
          />
        )}
      </AnimatePresence>

      {/* Lantern itself (the cursor) */}
      {pointer.active && !triggered && (
        <Lantern x={pointer.x} y={pointer.y} />
      )}

      {/* Initial instruction — fades after first interaction */}
      <AnimatePresence>
        {!pointer.active && !triggered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          >
            <p className="font-serif italic text-stone-500 text-base tracking-wide">
              Carmilla — pick up the lantern.
            </p>
          </motion.div>
        )}
        {pointer.active && discovered.size === 0 && !triggered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute bottom-32 left-1/2 -translate-x-1/2 pointer-events-none z-10"
          >
            <p className="font-serif italic text-stone-500 text-sm tracking-wide text-center">
              the village is dark. carry the light where you wish.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Discovery count — subtle */}
      {discovered.size > 0 && discovered.size < 5 && !triggered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none z-10"
        >
          <p className="font-mono text-[10px] tracking-widest text-stone-600 uppercase">
            {discovered.size} of many
          </p>
        </motion.div>
      )}

      {/* Title reveal */}
      <AnimatePresence>
        {titleRevealed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3 }}
            className="absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none"
          >
            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.1em', filter: 'blur(20px)' }}
              animate={{ opacity: 1, letterSpacing: '0.5em', filter: 'blur(0px)' }}
              transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-stone-100 text-6xl md:text-8xl tracking-[0.5em] text-center"
              style={{
                textShadow:
                  '0 0 40px rgba(255,240,220,0.2), 0 0 80px rgba(180,150,120,0.1)',
              }}
            >
              SERAPHAE
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 0.4, width: '120px' }}
              transition={{ duration: 3, delay: 2 }}
              className="h-px bg-stone-400 mt-12"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.6, y: 0 }}
              transition={{ duration: 2, delay: 4 }}
              className="font-serif italic text-stone-400 mt-12 text-base tracking-wide"
            >
              — for Carmilla, a letter in thirteen chapters
            </motion.p>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ duration: 2, delay: 6 }}
              onClick={onComplete}
              className="mt-20 font-mono text-[11px] tracking-[0.4em] text-stone-400 hover:text-stone-100 transition-colors pointer-events-auto"
            >
              BEGIN →
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components

function Lantern({ x, y }) {
  return (
    <>
      {/* Massive radial light revealing world */}
      <div
        className="absolute pointer-events-none z-20"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: '60vmin',
          height: '60vmin',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle, rgba(255,200,120,0.25) 0%, rgba(255,180,100,0.12) 20%, rgba(200,140,80,0.05) 40%, transparent 70%)',
          mixBlendMode: 'screen',
          filter: 'blur(2px)',
        }}
      />
      {/* Small lantern icon */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1, 1.05, 1],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute pointer-events-none z-30"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <svg width="42" height="56" viewBox="0 0 42 56" className="drop-shadow-2xl">
          {/* Hanging chain */}
          <line x1="21" y1="0" x2="21" y2="8" stroke="#3a2818" strokeWidth="1" />
          {/* Top cap */}
          <path d="M14 8 L28 8 L26 12 L16 12 Z" fill="#1f1410" stroke="#5a3e22" strokeWidth="0.5" />
          {/* Glass body */}
          <rect
            x="13"
            y="12"
            width="16"
            height="22"
            rx="1"
            fill="url(#lanternGlow)"
            stroke="#3a2818"
            strokeWidth="1"
          />
          {/* Frame bars */}
          <line x1="13" y1="12" x2="13" y2="34" stroke="#5a3e22" strokeWidth="1" />
          <line x1="29" y1="12" x2="29" y2="34" stroke="#5a3e22" strokeWidth="1" />
          <line x1="21" y1="12" x2="21" y2="34" stroke="#3a2818" strokeWidth="0.5" opacity="0.5" />
          {/* Bottom */}
          <path d="M11 34 L31 34 L29 38 L13 38 Z" fill="#1f1410" stroke="#5a3e22" strokeWidth="0.5" />
          {/* Flame inside */}
          <ellipse cx="21" cy="24" rx="2.5" ry="5" fill="#ffd07a">
            <animate attributeName="ry" values="5;4.2;5;4.6;5" dur="0.6s" repeatCount="indefinite" />
            <animate attributeName="rx" values="2.5;2.2;2.5;2.3;2.5" dur="0.5s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="21" cy="25" rx="1.2" ry="2.5" fill="#fff5dc" />
          <defs>
            <radialGradient id="lanternGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#ffe5b0" stopOpacity="0.6" />
              <stop offset="40%" stopColor="#ffaa50" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#3a2010" stopOpacity="0.1" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>
    </>
  );
}

function WhisperText({ text, pointer, isTrigger }) {
  // Position whisper near lantern but offset so it's readable
  const offsetX = pointer.x > 50 ? -16 : 16;
  const offsetY = pointer.y > 50 ? -10 : 10;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="absolute pointer-events-none z-25"
      style={{
        left: `${pointer.x + offsetX}%`,
        top: `${pointer.y + offsetY}%`,
        transform: 'translate(-50%, -50%)',
        maxWidth: '320px',
      }}
    >
      <p
        className={`font-serif italic text-center leading-relaxed ${
          isTrigger
            ? 'text-amber-100 text-2xl tracking-widest'
            : 'text-stone-200 text-base'
        }`}
        style={{
          textShadow: '0 0 12px rgba(0,0,0,0.9), 0 0 30px rgba(255,200,120,0.3)',
        }}
      >
        {text}
      </p>
    </motion.div>
  );
}

function SwedishVillageMap({ pointer, radius, triggered }) {
  // The map is a layered SVG on parchment.
  // It uses a radial gradient mask centered on the pointer to reveal only
  // what the lantern illuminates.
  const maskId = 'lantern-mask';

  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full z-10"
      style={{
        opacity: triggered ? 0 : 1,
        transition: 'opacity 2.5s ease-out',
      }}
    >
      <defs>
        {/* Parchment texture filter */}
        <filter id="paper-rough" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="2" />
          <feColorMatrix values="0 0 0 0 0.3
                                  0 0 0 0 0.22
                                  0 0 0 0 0.14
                                  0 0 0 0.4 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>

        {/* Ink filter */}
        <filter id="ink-bleed">
          <feGaussianBlur stdDeviation="0.4" />
        </filter>

        {/* Lantern reveal mask */}
        <radialGradient id={maskId} cx={`${pointer.x}%`} cy={`${pointer.y}%`} r={`${radius}%`}>
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="40%" stopColor="white" stopOpacity="0.85" />
          <stop offset="75%" stopColor="white" stopOpacity="0.3" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>

        <mask id="reveal-mask">
          <rect width="1000" height="600" fill={`url(#${maskId})`} />
        </mask>
      </defs>

      {/* Everything is rendered, but masked by the lantern */}
      <g mask="url(#reveal-mask)">
        {/* Parchment background */}
        <rect width="1000" height="600" fill="#1a140d" />
        <rect width="1000" height="600" fill="#2a1f15" filter="url(#paper-rough)" opacity="0.6" />

        {/* Paper grain */}
        <g opacity="0.15">
          {Array.from({ length: 40 }).map((_, i) => (
            <line
              key={i}
              x1={Math.random() * 1000}
              y1={Math.random() * 600}
              x2={Math.random() * 1000}
              y2={Math.random() * 600}
              stroke="#5a3e22"
              strokeWidth="0.3"
            />
          ))}
        </g>

        {/* Compass rose top right */}
        <g transform="translate(900, 80)" opacity="0.4">
          <circle cx="0" cy="0" r="30" fill="none" stroke="#8a6f4d" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="22" fill="none" stroke="#8a6f4d" strokeWidth="0.4" />
          <path d="M0 -28 L4 0 L0 28 L-4 0 Z" fill="#8a6f4d" opacity="0.7" />
          <path d="M-28 0 L0 -3 L28 0 L0 3 Z" fill="#8a6f4d" opacity="0.5" />
          <text x="0" y="-34" textAnchor="middle" fill="#8a6f4d" fontSize="10" fontFamily="serif">N</text>
        </g>

        {/* Mountains in the north */}
        <g opacity="0.7">
          <path
            d="M 50 180 L 120 80 L 180 140 L 240 70 L 310 130 L 380 90 L 460 160 L 540 100 L 620 150 L 700 90 L 780 140 L 860 100 L 950 170 L 950 220 L 50 220 Z"
            fill="#0e0a05"
            stroke="#5a3e22"
            strokeWidth="1"
            filter="url(#ink-bleed)"
          />
          {/* Mountain shading */}
          <path
            d="M 120 80 L 150 140 M 240 70 L 280 140 M 380 90 L 420 145 M 540 100 L 580 155 M 700 90 L 740 140"
            stroke="#3a2818"
            strokeWidth="0.5"
            fill="none"
          />
        </g>

        {/* Pine forest east */}
        <g opacity="0.85">
          {Array.from({ length: 35 }).map((_, i) => {
            const x = 720 + (i % 7) * 30 + (i % 3) * 8;
            const y = 280 + Math.floor(i / 7) * 35 + (i % 2) * 5;
            return (
              <g key={i} transform={`translate(${x},${y})`}>
                <path d="M 0 0 L -6 8 L -3 8 L -7 14 L -3 14 L -8 22 L 8 22 L 3 14 L 7 14 L 3 8 L 6 8 Z"
                      fill="#0e0a05" stroke="#3a2818" strokeWidth="0.4" />
              </g>
            );
          })}
        </g>

        {/* Frozen lake — bottom left */}
        <g>
          <ellipse cx="250" cy="430" rx="180" ry="65"
                   fill="#1a2025" stroke="#5a6f7a" strokeWidth="1.2"
                   opacity="0.85" filter="url(#ink-bleed)" />
          <ellipse cx="250" cy="430" rx="160" ry="55"
                   fill="none" stroke="#3a4550" strokeWidth="0.5"
                   strokeDasharray="2 4" opacity="0.6" />
          {/* Ice cracks */}
          <path d="M 180 410 L 220 440 L 270 425 L 320 450 M 200 460 L 250 430 L 290 460"
                stroke="#5a6f7a" strokeWidth="0.4" fill="none" opacity="0.5" />
          <text x="250" y="436" textAnchor="middle" fill="#5a6f7a"
                fontSize="11" fontFamily="serif" fontStyle="italic" opacity="0.6">
            den frusna sjön
          </text>
        </g>

        {/* The path winding through */}
        <path
          d="M 120 530 Q 200 500 280 480 T 400 420 Q 470 390 500 350 T 540 250 Q 540 200 510 170"
          stroke="#5a3e22"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="3 4"
          opacity="0.7"
        />

        {/* The bridge */}
        <g transform="translate(540, 380)">
          <rect x="-12" y="-2" width="24" height="4" fill="#1a140d" stroke="#5a3e22" strokeWidth="0.5" />
          <line x1="-10" y1="-2" x2="-10" y2="2" stroke="#5a3e22" strokeWidth="0.4" />
          <line x1="0" y1="-2" x2="0" y2="2" stroke="#5a3e22" strokeWidth="0.4" />
          <line x1="10" y1="-2" x2="10" y2="2" stroke="#5a3e22" strokeWidth="0.4" />
        </g>

        {/* The chapel on the hill */}
        <g transform="translate(490, 165)">
          <path d="M -16 12 L -16 -4 L 0 -16 L 16 -4 L 16 12 Z"
                fill="#1a140d" stroke="#8a6f4d" strokeWidth="0.8" />
          <path d="M 0 -16 L 0 -28 L 4 -28 L 4 -22 L 8 -22 L 8 -16"
                fill="#1a140d" stroke="#8a6f4d" strokeWidth="0.6" />
          <rect x="-3" y="-2" width="6" height="10" fill="#3a2818" />
          <circle cx="0" cy="-22" r="0.8" fill="#8a6f4d" />
        </g>

        {/* Graveyard behind the chapel */}
        <g transform="translate(580, 130)" opacity="0.7">
          <rect x="-2" y="0" width="3" height="6" fill="#3a2818" />
          <rect x="3" y="-1" width="3" height="7" fill="#3a2818" />
          <rect x="8" y="0" width="2" height="6" fill="#3a2818" />
          <path d="M 13 0 L 13 6 M 11 2 L 15 2" stroke="#3a2818" strokeWidth="0.6" />
          <rect x="17" y="1" width="3" height="5" fill="#3a2818" />
        </g>

        {/* Houses scattered */}
        {[
          { x: 380, y: 300, lit: true },
          { x: 320, y: 360, lit: false },
          { x: 430, y: 340, lit: false },
          { x: 270, y: 320, lit: false },
          { x: 460, y: 290, lit: false },
          { x: 350, y: 270, lit: false },
        ].map((h, i) => (
          <g key={i} transform={`translate(${h.x},${h.y})`}>
            <path d="M -10 8 L -10 -2 L 0 -10 L 10 -2 L 10 8 Z"
                  fill="#1a140d" stroke="#5a3e22" strokeWidth="0.6" />
            <path d="M -10 -2 L 0 -10 L 10 -2"
                  fill="none" stroke="#3a2818" strokeWidth="0.5" />
            {/* Window */}
            <rect x="-2" y="-1" width="4" height="4"
                  fill={h.lit ? '#ffcc66' : '#0a0805'}
                  stroke="#3a2818" strokeWidth="0.3">
              {h.lit && (
                <animate attributeName="opacity" values="0.8;1;0.85;1" dur="2s" repeatCount="indefinite" />
              )}
            </rect>
          </g>
        ))}

        {/* Smoke from chimney - far right */}
        <g transform="translate(820, 150)" opacity="0.6">
          <path d="M -10 8 L -10 -2 L 0 -10 L 10 -2 L 10 8 Z"
                fill="#1a140d" stroke="#5a3e22" strokeWidth="0.5" />
          <rect x="3" y="-6" width="3" height="6" fill="#1a140d" stroke="#5a3e22" strokeWidth="0.3" />
          <path d="M 4.5 -6 Q 6 -16 3 -22 Q 1 -28 5 -34 Q 7 -40 4 -45"
                stroke="#8a6f4d" strokeWidth="1" fill="none" opacity="0.5" strokeLinecap="round" />
        </g>

        {/* Raven */}
        <g transform="translate(640, 240)">
          <ellipse cx="0" cy="0" rx="4" ry="2.5" fill="#0a0805" />
          <circle cx="3" cy="-1" r="1.5" fill="#0a0805" />
          <path d="M -4 0 L -8 -2 M -4 1 L -8 1" stroke="#0a0805" strokeWidth="0.6" />
          <line x1="0" y1="2.5" x2="0" y2="6" stroke="#3a2818" strokeWidth="0.5" />
          <line x1="0" y1="6" x2="-3" y2="9" stroke="#3a2818" strokeWidth="0.5" />
          <line x1="0" y1="6" x2="3" y2="9" stroke="#3a2818" strokeWidth="0.5" />
          {/* Fencepost */}
          <line x1="0" y1="9" x2="0" y2="20" stroke="#5a3e22" strokeWidth="0.6" />
        </g>

        {/* Empty boat on shore */}
        <g transform="translate(180, 480)" opacity="0.85">
          <path d="M -16 0 Q -14 6 0 6 Q 14 6 16 0 Z"
                fill="#1a140d" stroke="#5a3e22" strokeWidth="0.7" />
          <line x1="-12" y1="2" x2="12" y2="2" stroke="#3a2818" strokeWidth="0.4" />
          <text x="0" y="14" textAnchor="middle" fill="#5a3e22"
                fontSize="7" fontFamily="serif" fontStyle="italic">en båt</text>
        </g>

        {/* THE FROZEN FOOTPRINT — the hidden trigger */}
        <g transform="translate(330, 390)" opacity="0.9">
          {/* Single bare footprint, faintly glowing */}
          <ellipse cx="0" cy="-4" rx="3" ry="4" fill="#3a4550" stroke="#5a6f7a" strokeWidth="0.3" />
          <circle cx="-2" cy="2" r="0.6" fill="#3a4550" />
          <circle cx="-1" cy="3" r="0.6" fill="#3a4550" />
          <circle cx="0" cy="3.5" r="0.6" fill="#3a4550" />
          <circle cx="1" cy="3" r="0.6" fill="#3a4550" />
          <circle cx="2" cy="2" r="0.6" fill="#3a4550" />
          {/* Subtle indicator: a faint shimmer */}
          <circle cx="0" cy="-1" r="6" fill="none" stroke="#7a8f9a" strokeWidth="0.3" opacity="0.4">
            <animate attributeName="r" values="6;10;6" dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Hand-written labels in faint Swedish */}
        <text x="500" y="60" textAnchor="middle" fill="#8a6f4d" fontSize="14"
              fontFamily="serif" fontStyle="italic" opacity="0.5">
          Norrland · midvinter
        </text>
        <text x="780" y="350" textAnchor="middle" fill="#8a6f4d" fontSize="9"
              fontFamily="serif" fontStyle="italic" opacity="0.5">
          tallskogen
        </text>
        <text x="495" y="195" textAnchor="middle" fill="#8a6f4d" fontSize="8"
              fontFamily="serif" fontStyle="italic" opacity="0.5">
          kapellet
        </text>
      </g>

      {/* Subtle warm tint everywhere the lantern lit */}
    </svg>
  );
}

function SnowDissolve() {
  // Generate snowflakes
  const flakes = Array.from({ length: 80 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 8 + Math.random() * 8,
    size: 1 + Math.random() * 3,
    drift: (Math.random() - 0.5) * 30,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-15 pointer-events-none"
    >
      {flakes.map((f) => (
        <motion.div
          key={f.id}
          initial={{ y: '-10vh', x: 0, opacity: 0 }}
          animate={{
            y: '110vh',
            x: f.drift,
            opacity: [0, 0.8, 0.8, 0],
          }}
          transition={{
            duration: f.duration,
            delay: f.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute rounded-full bg-stone-100"
          style={{
            left: `${f.x}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            filter: 'blur(0.5px)',
          }}
        />
      ))}
    </motion.div>
  );
}
