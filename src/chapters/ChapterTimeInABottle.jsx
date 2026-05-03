import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import deskLampImage from '../assets/desk-lamp.jpg';
import seraphaePortrait from '../assets/seraphae-portrait.jpg';

/**
 * ChapterTimeInABottle (Chapter 4) — "Time in a Bottle"
 *
 * Scene: dim banker's-lamp desk (B&W photographic backdrop). On the desk:
 *   - A glass bottle glowing amber, with 20 message-fragments drifting inside
 *   - A vintage clock locked at 9:30
 *   - Seraphae's portrait in an ornate frame (the only colour pop)
 *
 * Game: hover the bottle to "look inside". Click any drifting fragment to
 * catch it. It rises out through the cork, unfolds in mid-air, and reveals a
 * message. She can KEEP it (pins beside the photo) or RELEASE it (returns to
 * the bottle). Once all 20 are caught, the bottle seals itself and the final
 * line appears.
 */

const MESSAGES = [
  '9:30 was the only minute that mattered.',
  'every other hour was waiting.',
  'the night I almost cried telling you about my day.',
  "you didn't change the subject. you stayed.",
  'I just wanted to talk to you.',
  'I just wanted to see you in person.',
  'I just wanted to be with you.',
  'forever was a small word once. then I met you.',
  'if time has a key, I would have given it to you.',
  'I would have locked us inside this minute.',
  'I waited for the dot to appear. then I read it three times.',
  '9:30 made everything else worth it.',
  'I learned to live between your messages.',
  'I told you things I never told anyone.',
  'the silence with you was different. it was kind.',
  'I still check at 9:30. even though.',
  'if I could save time in a bottle, this would be the first thing I saved.',
  'time can pass. it just passes slower at 9:30.',
  'every clock in the world says something else now.',
  'mine never moved past 9:30.',
];

export default function ChapterTimeInABottle({ onComplete }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [phase, setPhase] = useState('intro'); // intro -> game -> sealed -> end
  const [caughtIndices, setCaughtIndices] = useState([]); // ids that have been caught
  const [keptIndices, setKeptIndices] = useState([]);     // ids she chose to keep (pinned)
  const [activeMessage, setActiveMessage] = useState(null); // the one currently displayed mid-air
  const [hoveringBottle, setHoveringBottle] = useState(false);

  // Preload backdrop
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageLoaded(true);
    img.src = deskLampImage;
  }, []);

  // After image loaded, intro phase plays for a few seconds then opens the game
  useEffect(() => {
    if (!imageLoaded) return;
    const t = setTimeout(() => setPhase('game'), 4500);
    return () => clearTimeout(t);
  }, [imageLoaded]);

  // When all messages caught, transition to sealed → end
  useEffect(() => {
    if (phase === 'game' && caughtIndices.length === MESSAGES.length) {
      const t1 = setTimeout(() => setPhase('sealed'), 1200);
      const t2 = setTimeout(() => setPhase('end'), 8000);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [caughtIndices.length, phase]);

  const handleCatchFragment = (idx) => {
    if (caughtIndices.includes(idx)) return;
    setActiveMessage(idx);
  };

  const handleKeep = () => {
    if (activeMessage === null) return;
    setCaughtIndices((c) => [...c, activeMessage]);
    setKeptIndices((k) => [...k, activeMessage]);
    setActiveMessage(null);
  };

  const handleRelease = () => {
    if (activeMessage === null) return;
    setCaughtIndices((c) => [...c, activeMessage]);
    setActiveMessage(null);
  };

  return (
    <div className="page-stage" style={{ background: '#000', overflow: 'hidden' }}>
      {/* Loading state */}
      {!imageLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-serif italic text-stone-500 text-sm tracking-widest">
            opening the room...
          </p>
        </div>
      )}

      {/* Backdrop with subtle Ken Burns drift */}
      <Backdrop imageLoaded={imageLoaded} />

      {/* Warm tone overlay (since the source is B&W, we add subtle amber wash from the bottle area) */}
      {imageLoaded && (
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 70%, rgba(255,170,90,0.18) 0%, rgba(180,100,50,0.06) 40%, transparent 70%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Vignette */}
      {imageLoaded && (
        <div
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)',
          }}
        />
      )}

      {/* DESK OBJECTS — only after image loaded */}
      {imageLoaded && (
        <>
          {/* Photo frame (her portrait) — left side of desk */}
          <PhotoFrame keptCount={keptIndices.length} />

          {/* Pinned kept messages — beside the photo frame */}
          <KeptMessages keptIndices={keptIndices} />

          {/* Vintage clock locked at 9:30 — right side */}
          <Clock isSealing={phase === 'sealed'} />

          {/* The bottle, centerpiece */}
          <Bottle
            phase={phase}
            caughtIndices={caughtIndices}
            onCatchFragment={handleCatchFragment}
            onHoverChange={setHoveringBottle}
            disabled={activeMessage !== null}
          />
        </>
      )}

      {/* Intro line */}
      <AnimatePresence>
        {phase === 'intro' && imageLoaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 px-6"
          >
            <p
              className="font-serif italic text-stone-100 text-2xl md:text-3xl text-center"
              style={{ textShadow: '0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(255,180,120,0.2)' }}
            >
              9:30. every night.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint when game starts */}
      <AnimatePresence>
        {phase === 'game' && caughtIndices.length === 0 && !activeMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0.55, 0.55, 0] }}
            transition={{ duration: 12, times: [0, 0.1, 0.5, 0.9, 1], delay: 0.5 }}
            className="absolute top-12 inset-x-0 flex justify-center pointer-events-none z-30 px-6"
          >
            <p
              className="font-serif italic text-stone-200 text-base md:text-lg text-center"
              style={{ textShadow: '0 0 16px rgba(0,0,0,0.95)' }}
            >
              there are messages drifting inside the bottle.
              <br />
              <span className="text-stone-300 text-sm">click them to catch them.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Counter — subtle */}
      {phase === 'game' && caughtIndices.length > 0 && caughtIndices.length < MESSAGES.length && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1 }}
          className="absolute bottom-32 left-1/2 -translate-x-1/2 pointer-events-none z-30"
        >
          <p className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase">
            {caughtIndices.length} of {MESSAGES.length}
          </p>
        </motion.div>
      )}

      {/* Active message display (when she catches one) */}
      <AnimatePresence>
        {activeMessage !== null && (
          <ActiveMessage
            text={MESSAGES[activeMessage]}
            onKeep={handleKeep}
            onRelease={handleRelease}
          />
        )}
      </AnimatePresence>

      {/* Sealed state */}
      <AnimatePresence>
        {phase === 'sealed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 px-6"
          >
            <p
              className="font-serif italic text-stone-100 text-xl md:text-2xl text-center max-w-xl leading-relaxed"
              style={{ textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(255,180,120,0.3)' }}
            >
              I sealed every minute we had into glass.
              <br />
              I let you keep the key.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* End screen */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ─── BACKDROP ────────────────────────────────────────────────────────
function Backdrop({ imageLoaded }) {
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

  // Slow zoom-in over 60s; gentle drift
  const zoom = 1.0 + Math.min(time / 60, 1) * 0.08;
  const driftX = -Math.min(time / 60, 1) * 1.0;
  const driftY = Math.sin(time * 0.1) * 0.5;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: imageLoaded ? 1 : 0 }}
      transition={{ duration: 3.5, ease: 'easeOut' }}
      className="absolute inset-0"
      style={{
        backgroundImage: `url(${deskLampImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: `scale(${zoom}) translate(${driftX}%, ${driftY}%)`,
        transformOrigin: '50% 60%',
        willChange: 'transform',
      }}
    />
  );
}

// ─── PHOTO FRAME (Seraphae's portrait) ───────────────────────────────
function PhotoFrame({ keptCount }) {
  const intensity = Math.min(keptCount / MESSAGES.length, 1);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 2.5, delay: 1 }}
      className="absolute z-10 pointer-events-none"
      style={{
        left: '12%',
        bottom: '14%',
        transform: 'rotate(-4deg)',
      }}
    >
      <div
        className="p-3 shadow-2xl"
        style={{
          background:
            'linear-gradient(135deg, #6a4a28, #3a2418 50%, #5a3818)',
          border: '2px solid #1a0e06',
          boxShadow: `0 12px 30px rgba(0,0,0,0.8), 0 0 ${20 + intensity * 30}px rgba(255,180,120,${0.2 + intensity * 0.4})`,
        }}
      >
        {/* Inner gold rim */}
        <div
          className="p-2"
          style={{
            background:
              'linear-gradient(135deg, #b89a5a 0%, #8a6f48 50%, #b89a5a 100%)',
          }}
        >
          {/* Photo */}
          <div
            className="relative"
            style={{
              width: 'min(160px, 18vw)',
              height: 'min(200px, 22vw)',
              backgroundImage: `url(${seraphaePortrait})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Slight warm filter so she glows like a memory */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse, transparent 50%, rgba(40,20,5,0.3) 100%)',
              }}
            />
          </div>
        </div>
      </div>
      {/* Caption tag */}
      <div
        className="mt-2 text-center font-serif italic"
        style={{
          color: '#d8c89a',
          fontSize: '12px',
          textShadow: '0 0 8px rgba(0,0,0,0.95)',
          letterSpacing: '0.1em',
        }}
      >
        — seraphae —
      </div>
    </motion.div>
  );
}

// ─── KEPT MESSAGES (pinned beside the photo) ─────────────────────────
function KeptMessages({ keptIndices }) {
  return (
    <div
      className="absolute z-10 pointer-events-none"
      style={{
        left: '5%',
        bottom: '8%',
        width: '24%',
        maxWidth: '300px',
      }}
    >
      <AnimatePresence>
        {keptIndices.slice(-4).map((idx, i) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30, x: 50, rotate: 0, scale: 0.7 }}
            animate={{
              opacity: 0.85 - i * 0.1,
              y: -i * 22,
              x: (i % 2 === 0 ? -3 : 3),
              rotate: ((idx * 31) % 9) - 4,
              scale: 1,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 px-3 py-2"
            style={{
              background:
                'linear-gradient(180deg, #ebd9b8 0%, #d8c098 100%)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
              fontFamily: '"Cormorant Garamond", serif',
              fontStyle: 'italic',
              fontSize: '11px',
              color: '#3a2010',
              maxWidth: '100%',
              lineHeight: '1.3',
            }}
          >
            {MESSAGES[idx]}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── CLOCK ──────────────────────────────────────────────────────────
function Clock({ isSealing }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 2.5, delay: 1.5 }}
      className="absolute z-10 pointer-events-none"
      style={{
        right: '10%',
        bottom: '20%',
        width: 'min(160px, 18vw)',
        height: 'min(160px, 18vw)',
      }}
    >
      <div className="relative w-full h-full">
        {/* Outer frame (brass) */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #d8b878 0%, #a88848 40%, #5a3818 100%)',
            boxShadow:
              '0 8px 24px rgba(0,0,0,0.8), inset 0 0 0 4px #3a2010, 0 0 30px rgba(255,180,120,0.3)',
          }}
        />
        {/* Face */}
        <div
          className="absolute rounded-full"
          style={{
            inset: '14%',
            background:
              'radial-gradient(circle at 50% 40%, #f4e8c8 0%, #d8c098 70%, #a88848 100%)',
            boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.3)',
          }}
        />
        {/* Hour markers (Roman numerals — drawn as text positions) */}
        {['XII', 'III', 'VI', 'IX'].map((n, i) => {
          const positions = [
            { top: '17%', left: '50%', x: '-50%', y: '0' },
            { top: '50%', left: '83%', x: '-100%', y: '-50%' },
            { top: '83%', left: '50%', x: '-50%', y: '-100%' },
            { top: '50%', left: '17%', x: '0', y: '-50%' },
          ];
          const p = positions[i];
          return (
            <div
              key={n}
              className="absolute font-serif font-bold"
              style={{
                top: p.top,
                left: p.left,
                transform: `translate(${p.x}, ${p.y})`,
                color: '#1a0e06',
                fontSize: 'min(14px, 1.5vw)',
              }}
            >
              {n}
            </div>
          );
        })}
        {/* Hour markers — small dots for I, II, IV, V, VII, VIII, X, XI */}
        {[1, 2, 4, 5, 7, 8, 10, 11].map((h) => {
          const angle = (h / 12) * Math.PI * 2 - Math.PI / 2;
          const r = 38; // % from center
          return (
            <div
              key={h}
              className="absolute rounded-full"
              style={{
                top: `${50 + Math.sin(angle) * r}%`,
                left: `${50 + Math.cos(angle) * r}%`,
                transform: 'translate(-50%, -50%)',
                width: '3px',
                height: '3px',
                background: '#3a2010',
              }}
            />
          );
        })}

        {/* Hour hand at 9:30 (between 9 and 10).
            Hand origin: top-center, default points DOWN (6 o'clock).
            CSS rotate is clockwise. From 6:
              90° = points to 9 (left). Wait, let me recheck:
              90° clockwise from "down" = "left" -> 9 o'clock.  ❌ NO. 90° clockwise from 6 = 9? 
              Actually: rotate(0) = down(6); rotate(90) = clockwise -> left(9).
            Wait. Clockwise from 6 by 90°: 6→7→8→9. Yes that's correct -> 9 o'clock.
            So hour at 9:30 = rotate(90 + 15) = rotate(105deg)? Let me recheck...
            6 to 9 clockwise = 90°. 6 to 10 clockwise = 120°. So 6 to 9:30 clockwise = 105°.
            Or wait — clockwise means: from 12 → 1 → 2 → 3 (right side). 
            From the BOTTOM (6 o'clock), clockwise goes 6 → 7 → 8 → 9 (left side). Confirmed.
            So 105° from down = 9:30 ✓ — original 105° was correct!
            
            But wait — user said it showed "4 o'clock". If 285° showed 4 o'clock,
            then 285° rotation from 6 went... 285° clockwise from 6.
            285° clockwise from 6: 6→7→8→9→10→11→12→1→2→3→4 = 30°*9.5 ≈ 285°. Yes that's 4 o'clock.
            So 105° should give 9:30. Confirmed correct rotation.
            
            But user is right — the original 285° gave the WRONG time. So 105° IS the fix.
        */}
        <div
          className="absolute"
          style={{
            top: '50%',
            left: '50%',
            width: '4px',
            height: '30%',
            background: '#1a0e06',
            transformOrigin: 'top center',
            transform: 'translate(-50%, 0) rotate(105deg)',
            borderRadius: '2px',
          }}
        />
        {/* Minute hand at 6 (pointing down). Default rotation = 0° already points down. */}
        <div
          className="absolute"
          style={{
            top: '50%',
            left: '50%',
            width: '3px',
            height: '40%',
            background: '#1a0e06',
            transformOrigin: 'top center',
            transform: 'translate(-50%, 0) rotate(0deg)',
            borderRadius: '1.5px',
          }}
        />
        {/* Center cap */}
        <div
          className="absolute"
          style={{
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '12px',
            height: '12px',
            background: '#1a0e06',
            border: '2px solid #5a3818',
            borderRadius: '50%',
          }}
        />
        {/* Glass shine */}
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            inset: '14%',
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.06) 100%)',
          }}
        />

        {/* Sealing pulse */}
        {isSealing && (
          <motion.div
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0, 0.6, 0], scale: [1, 1.4, 1.6] }}
            transition={{ duration: 3, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              boxShadow: '0 0 60px 30px rgba(255,200,140,0.7)',
            }}
          />
        )}
      </div>

      {/* Tiny "9:30" label below clock */}
      <p
        className="absolute font-mono text-stone-300 tracking-widest text-center w-full"
        style={{
          bottom: '-22px',
          fontSize: '10px',
          textShadow: '0 0 8px rgba(0,0,0,0.9)',
          opacity: 0.6,
        }}
      >
        — 9:30 —
      </p>
    </motion.div>
  );
}

// ─── BOTTLE with drifting message fragments ──────────────────────────
function Bottle({ phase, caughtIndices, onCatchFragment, onHoverChange, disabled }) {
  const [time, setTime] = useState(0);
  const containerRef = useRef(null);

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

  // Generate stable per-fragment trajectories
  const fragments = useMemo(() => {
    return MESSAGES.map((_, i) => ({
      id: i,
      // Each fragment has its own circular orbit inside the bottle
      orbitRadiusX: 0.15 + Math.random() * 0.18,  // as fraction of bottle width
      orbitRadiusY: 0.12 + Math.random() * 0.18,
      angularSpeed: (0.1 + Math.random() * 0.25) * (Math.random() > 0.5 ? 1 : -1),
      phase: Math.random() * Math.PI * 2,
      yBase: 0.25 + Math.random() * 0.5, // vertical drift base
      ySpeed: 0.2 + Math.random() * 0.25,
    }));
  }, []);

  // Bottle dimensions and position
  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 3, delay: 0.5 }}
      className="absolute z-20"
      style={{
        left: '50%',
        bottom: '15%',
        transform: 'translateX(-50%)',
        width: 'min(220px, 26vw)',
        height: 'min(380px, 44vw)',
        pointerEvents: 'none',
      }}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Outer glow halo */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: '-30%',
          background:
            'radial-gradient(circle, rgba(255,210,150,0.35) 0%, rgba(255,170,100,0.18) 25%, rgba(220,140,80,0.08) 50%, transparent 75%)',
          mixBlendMode: 'screen',
          filter: 'blur(8px)',
          opacity: 0.7 + Math.sin(time * 1.2) * 0.15,
        }}
      />

      {/* Glass bottle SVG */}
      <svg
        viewBox="0 0 200 380"
        width="100%"
        height="100%"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="bottle-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0a1820" stopOpacity="0.35" />
            <stop offset="30%" stopColor="#1a3038" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#2a4858" stopOpacity="0.12" />
            <stop offset="70%" stopColor="#1a3038" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0a1820" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="bottle-highlight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="20%" stopColor="rgba(255,255,255,0)" />
            <stop offset="35%" stopColor="rgba(255,255,255,0.35)" />
            <stop offset="42%" stopColor="rgba(255,255,255,0.05)" />
          </linearGradient>
          <radialGradient id="inner-glow" cx="0.5" cy="0.7" r="0.5">
            <stop offset="0%" stopColor="rgba(255,210,150,0.7)" />
            <stop offset="50%" stopColor="rgba(255,170,90,0.3)" />
            <stop offset="100%" stopColor="rgba(255,170,90,0)" />
          </radialGradient>

          {/* Clip path for inner bottle area (so fragments only render inside) */}
          <clipPath id="bottle-clip">
            <path d="M 60 100 L 60 90 Q 60 70 80 60 L 80 30 Q 80 20 100 20 Q 120 20 120 30 L 120 60 Q 140 70 140 90 L 140 100 Q 165 145 165 220 Q 165 320 130 350 L 70 350 Q 35 320 35 220 Q 35 145 60 100 Z" />
          </clipPath>
        </defs>

        {/* Inner glow */}
        <ellipse cx="100" cy="250" rx="80" ry="110" fill="url(#inner-glow)" />

        {/* Bottle body outline */}
        <path
          d="M 60 100 L 60 90 Q 60 70 80 60 L 80 30 Q 80 20 100 20 Q 120 20 120 30 L 120 60 Q 140 70 140 90 L 140 100 Q 165 145 165 220 Q 165 320 130 350 L 70 350 Q 35 320 35 220 Q 35 145 60 100 Z"
          fill="url(#bottle-glass)"
          stroke="#3a5860"
          strokeWidth="1.5"
        />

        {/* Glass highlight */}
        <path
          d="M 60 100 L 60 90 Q 60 70 80 60 L 80 30 Q 80 20 100 20 Q 120 20 120 30 L 120 60 Q 140 70 140 90 L 140 100 Q 165 145 165 220 Q 165 320 130 350 L 70 350 Q 35 320 35 220 Q 35 145 60 100 Z"
          fill="url(#bottle-highlight)"
        />

        {/* Cork */}
        <rect x="80" y="10" width="40" height="22" rx="3" fill="#9a7848" stroke="#5a3818" strokeWidth="0.5" />
        <ellipse cx="100" cy="11" rx="20" ry="3" fill="#7a5a28" />
        <ellipse cx="100" cy="11" rx="18" ry="2" fill="#b89860" opacity="0.5" />

        {/* Time-particles (golden swirl) inside bottle */}
        <g clipPath="url(#bottle-clip)">
          {Array.from({ length: 50 }).map((_, i) => {
            const a = i * 0.6 + time * (0.3 + (i % 3) * 0.1);
            const r = 18 + (i % 4) * 12;
            const cy = 100 + ((time * 12 + i * 30) % 240);
            const cx = 100 + Math.cos(a) * r;
            const op = 0.3 + Math.sin(time * 1.5 + i) * 0.4;
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={1 + (i % 3) * 0.5}
                fill="#ffd49a"
                opacity={op}
              />
            );
          })}
        </g>
      </svg>

      {/* Drifting message fragments (HTML overlay so they're clickable) */}
      <div className="absolute inset-0">
        {fragments.map((f) => {
          if (caughtIndices.includes(f.id)) return null;
          // Compute position inside bottle as percentage
          const angle = f.phase + time * f.angularSpeed;
          const xPct = 50 + Math.cos(angle) * f.orbitRadiusX * 100;
          const yPct =
            22 + ((f.yBase + time * f.ySpeed * 0.05) % 0.6) * 100 +
            Math.sin(angle) * f.orbitRadiusY * 50;

          return (
            <FragmentDot
              key={f.id}
              xPct={xPct}
              yPct={yPct}
              onClick={() => !disabled && onCatchFragment(f.id)}
              disabled={disabled}
              hoverable={phase === 'game'}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── A single drifting fragment dot inside the bottle ───────────────
function FragmentDot({ xPct, yPct, onClick, disabled, hoverable }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      className="absolute"
      style={{
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: 'translate(-50%, -50%)',
        width: '20px',
        height: '20px',
        cursor: disabled || !hoverable ? 'default' : 'pointer',
        pointerEvents: disabled ? 'none' : 'auto',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      {/* The fragment's visible glow */}
      <div
        className="absolute inset-0 rounded-full transition-all duration-300"
        style={{
          background:
            'radial-gradient(circle, #fff5dc 0%, #ffd49a 35%, rgba(255,170,90,0.6) 70%, rgba(255,170,90,0) 100%)',
          boxShadow: hover
            ? '0 0 18px 6px rgba(255,210,150,0.95)'
            : '0 0 8px 2px rgba(255,200,140,0.7)',
          transform: hover ? 'scale(1.5)' : 'scale(1)',
        }}
      />
      {/* Tiny folded paper icon visible on hover */}
      {hover && (
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-mono tracking-widest text-stone-100 whitespace-nowrap"
          style={{ textShadow: '0 0 6px rgba(0,0,0,0.95)' }}
        >
          CATCH
        </div>
      )}
    </div>
  );
}

// ─── ACTIVE MESSAGE display when she's caught one ───────────────────
function ActiveMessage({ text, onKeep, onRelease }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="absolute inset-0 z-50 flex items-center justify-center px-6"
      style={{
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(2px)',
      }}
    >
      <div className="flex flex-col items-center gap-12 max-w-2xl pointer-events-auto">
        {/* The unfolding paper */}
        <motion.div
          initial={{ opacity: 0, scale: 0.4, rotateX: 90, y: 100 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: -50 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative px-10 py-12 max-w-xl"
          style={{
            background:
              'linear-gradient(180deg, #f0debc 0%, #d8c098 50%, #c0a878 100%)',
            boxShadow:
              '0 20px 60px rgba(0,0,0,0.85), 0 0 80px rgba(255,180,120,0.4)',
            transform: 'rotate(-1deg)',
          }}
        >
          {/* Slight aged texture */}
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 30% 20%, rgba(120,80,40,0.1) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(120,80,40,0.15) 0%, transparent 50%)',
            }}
          />
          <p
            className="font-serif italic text-stone-900 text-2xl md:text-3xl text-center leading-relaxed relative z-10"
          >
            {text}
          </p>
        </motion.div>

        {/* Keep / Release buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="flex gap-8"
        >
          <button
            onClick={onKeep}
            className="px-8 py-3 border border-amber-300/50 hover:border-amber-200 hover:bg-amber-200/5 transition-all duration-500 font-mono tracking-[0.3em] text-amber-100 text-xs"
            style={{ textShadow: '0 0 8px rgba(255,200,140,0.4)' }}
          >
            KEEP
          </button>
          <button
            onClick={onRelease}
            className="px-8 py-3 border border-stone-500/50 hover:border-stone-300 hover:bg-stone-500/5 transition-all duration-500 font-mono tracking-[0.3em] text-stone-300 text-xs"
          >
            RELEASE
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─── END SCREEN ─────────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(0,0,0,0.7)' }}
    >
      <motion.p
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 5, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-100 text-2xl md:text-4xl text-center max-w-2xl leading-relaxed"
        style={{
          textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(255,200,140,0.18)',
        }}
      >
        every clock in the world says something else now.
        <br />
        mine never moved past 9:30.
      </motion.p>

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
