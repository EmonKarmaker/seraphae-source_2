import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * ChapterEchoes (Chapter 11) — "Echoes" by Pink Floyd
 *
 * The Constellation That Beats.
 * - Deep night sky background.
 * - Pulsing red heartbeat at the center.
 * - 20 stars positioned in the shape of a woman in a saree.
 * - Click stars in order to connect them; each connection reveals a fantasy
 *   line in time with the next heartbeat.
 * - When the silhouette is complete, it glows blue.
 * - Final lines, then continue.
 */

// 20 fantasy lines, ordered to match constellation connection order
// (most intimate ones land in the heart/chest area, saree line is final)
const FANTASIES = [
  'I wanted to be in your arms.',
  'I wanted to put my head on your lap.',
  'I wanted to feel your forehead against mine.',
  'I wanted to kiss you.',
  'I wanted to smell like you.',
  'I wanted to hear you laugh into my chest.',
  'I wanted to fall asleep listening to you breathing.',
  'I wanted to hold your hand under the table.',
  'I wanted to share a single chair with you.',
  'I wanted to know what your hair smells like at the end of a long day.',
  'I wanted you to fall asleep with your head on my shoulder.',
  'I wanted to memorize the back of your neck.',
  'I wanted to wake up before you and watch you wake up.',
  'I wanted to feed you the first bite.',
  'I wanted to walk in the rain with you and not say anything.',
  'I wanted to be the reason you fixed your hair.',
  'I wanted to be cold so you would pull me closer.',
  'I wanted you to pull a thread from my shirt without asking.',
  'I wanted to button up the back of your saree.',
  'I wanted to see you in a blue saree.',
];

// Star positions forming a saree silhouette (positions in % of viewport)
// The silhouette is a stylized woman facing slightly to her right (our left).
// Stars are ordered to be connected in this sequence — the order traces the silhouette.
const STARS = [
  // Head (top center, slightly right)
  { x: 51, y: 18, region: 'head' },
  { x: 48, y: 22, region: 'head' },
  // Neck/shoulder line — left shoulder
  { x: 44, y: 28, region: 'shoulder' },
  // Saree drape diagonal across chest (left shoulder to right hip)
  { x: 42, y: 35, region: 'drape' },
  { x: 47, y: 42, region: 'drape' },
  { x: 52, y: 48, region: 'drape' },
  { x: 56, y: 54, region: 'drape' },
  // Right arm curve (hanging down from right shoulder)
  { x: 56, y: 32, region: 'arm' },
  { x: 60, y: 42, region: 'arm' },
  // Right hip / waist curve
  { x: 58, y: 60, region: 'hip' },
  { x: 50, y: 62, region: 'hip' },
  { x: 42, y: 60, region: 'hip' },
  // Saree flowing down — left side, gentle curve
  { x: 40, y: 70, region: 'skirt' },
  { x: 38, y: 80, region: 'skirt' },
  { x: 40, y: 90, region: 'skirt' },
  // Bottom hem
  { x: 50, y: 92, region: 'hem' },
  { x: 60, y: 90, region: 'hem' },
  // Right side flowing back up
  { x: 62, y: 80, region: 'skirt' },
  { x: 60, y: 70, region: 'skirt' },
  // Final star — back to right hip, completes the figure (the saree star)
  { x: 56, y: 60, region: 'final' },
];

// Connection order: connect stars sequentially [0->1, 1->2, ... 18->19, then 19->0 to close shape]
// We don't need explicit edges — we just track currentIdx and each click connects to previous
export default function ChapterEchoes({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> sky -> reveal -> end
  const [connectedCount, setConnectedCount] = useState(0); // how many stars connected
  const [activeFantasy, setActiveFantasy] = useState(null); // currently visible fantasy
  const [heartbeatScale, setHeartbeatScale] = useState(1);
  const heartbeatRef = useRef(null);

  // Auto-advance from intro
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('sky'), 8500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Heartbeat animation - manual rAF driven so we can trigger thumps on click
  useEffect(() => {
    if (phase !== 'sky') return;
    let raf;
    const start = Date.now();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      // Slow heartbeat: ~50 bpm = beat every 1.2s, with characteristic double-thump
      const beatPeriod = 1.2;
      const t = (elapsed % beatPeriod) / beatPeriod;
      // Two thumps: at t=0 and t=0.15 (lub-dub)
      let scale = 1;
      if (t < 0.05) scale = 1 + Math.sin(t / 0.05 * Math.PI) * 0.4;
      else if (t > 0.15 && t < 0.20) scale = 1 + Math.sin((t - 0.15) / 0.05 * Math.PI) * 0.25;
      setHeartbeatScale(scale);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // When all stars connected, advance to reveal phase
  useEffect(() => {
    if (phase === 'sky' && connectedCount === STARS.length) {
      const t = setTimeout(() => setPhase('reveal'), 5000);
      return () => clearTimeout(t);
    }
  }, [connectedCount, phase]);

  // Reveal phase auto-advances to end
  useEffect(() => {
    if (phase === 'reveal') {
      const t = setTimeout(() => setPhase('end'), 13000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleStarClick = (index) => {
    // Only allow clicking the next-in-sequence star
    if (index !== connectedCount) return;
    setConnectedCount(connectedCount + 1);
    // Show the corresponding fantasy
    setActiveFantasy({
      text: FANTASIES[index],
      key: index,
      x: STARS[index].x,
      y: STARS[index].y,
    });
    // Hide it after some time
    setTimeout(() => {
      setActiveFantasy((current) => (current && current.key === index ? null : current));
    }, 5500);
  };

  return (
    <div className="page-stage" style={{ background: '#02030a', overflow: 'hidden' }}>
      {/* Drifting nebula background */}
      <NebulaBackground />

      {/* Random ambient stars (decorative, not interactive) */}
      <AmbientStars />

      {/* INTRO */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* SKY scene with constellation stars */}
      {phase === 'sky' && (
        <SkyScene
          connectedCount={connectedCount}
          activeFantasy={activeFantasy}
          onStarClick={handleStarClick}
          heartbeatScale={heartbeatScale}
        />
      )}

      {/* REVEAL — silhouette glows blue, then fades */}
      <AnimatePresence>
        {phase === 'reveal' && <RevealScene />}
      </AnimatePresence>

      {/* END */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ── NEBULA BACKGROUND ───────────────────────────────────────────
function NebulaBackground() {
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 30% 30%, rgba(40,30,80,0.4) 0%, transparent 50%), ' +
            'radial-gradient(ellipse at 70% 70%, rgba(20,40,80,0.35) 0%, transparent 50%), ' +
            'radial-gradient(ellipse at 50% 50%, rgba(40,20,60,0.25) 0%, transparent 60%)',
        }}
      />
    </>
  );
}

// ── AMBIENT STARS (decorative twinkling background stars) ─────
function AmbientStars() {
  // 60 deterministic ambient stars
  const stars = Array.from({ length: 60 }).map((_, i) => ({
    id: i,
    x: ((i * 137.5) % 100),
    y: ((i * 73.3) % 100),
    size: 0.5 + ((i * 17) % 10) * 0.15,
    delay: (i * 0.13) % 4,
    duration: 2 + (i % 4),
  }));

  return (
    <div className="absolute inset-0 pointer-events-none">
      {stars.map((s) => (
        <motion.div
          key={s.id}
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: s.duration, repeat: Infinity, delay: s.delay }}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: '#e8e8ff',
            boxShadow: `0 0 ${s.size * 3}px ${s.size * 0.5}px rgba(220,220,255,0.4)`,
          }}
        />
      ))}
    </div>
  );
}

// ── INTRO OVERLAY ──────────────────────────────────────────────
function IntroOverlay() {
  const lines = [
    { text: 'I imagined you, in here.', delay: 0.5 },
    { text: 'all the small things I wanted.', delay: 2.4 },
    { text: 'they lived as stars.', delay: 4.4 },
    { text: 'they never came down.', delay: 6.5, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(2,3,10,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.bold ? 'text-stone-50 text-2xl md:text-3xl pt-4' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(180,200,240,0.3), 0 0 36px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── SKY SCENE ──────────────────────────────────────────────────
function SkyScene({ connectedCount, activeFantasy, onStarClick, heartbeatScale }) {
  return (
    <>
      {/* Heartbeat at center */}
      <Heartbeat scale={heartbeatScale} />

      {/* Hint at top */}
      {connectedCount === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0.6, 0] }}
          transition={{ duration: 11, times: [0, 0.1, 0.85, 1], delay: 0.5 }}
          className="absolute top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-6"
        >
          <p
            className="font-serif italic text-stone-200 text-base md:text-lg text-center max-w-xl"
            style={{ textShadow: '0 0 14px rgba(0,0,0,0.95)' }}
          >
            connect the stars in time with my heart.
            <br />
            <span className="text-stone-400 text-sm">each beat is a thing I wanted.</span>
          </p>
        </motion.div>
      )}

      {/* Counter */}
      <div className="absolute bottom-8 right-8 z-30 pointer-events-none">
        <p
          className="font-mono text-[10px] tracking-[0.4em] text-stone-300 uppercase opacity-70"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          {connectedCount} / {STARS.length}
        </p>
      </div>

      {/* SVG layer for connection lines (behind stars) */}
      <svg
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{ width: '100%', height: '100%' }}
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        {/* Draw lines between connected stars */}
        {STARS.slice(0, connectedCount).map((star, i) => {
          if (i === 0) return null;
          const prev = STARS[i - 1];
          return (
            <motion.line
              key={`line-${i}`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.7 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              x1={prev.x}
              y1={prev.y}
              x2={star.x}
              y2={star.y}
              stroke="rgba(180,200,240,0.6)"
              strokeWidth="0.15"
              vectorEffect="non-scaling-stroke"
              style={{ filter: 'drop-shadow(0 0 2px rgba(180,200,240,0.6))' }}
            />
          );
        })}
      </svg>

      {/* Stars */}
      {STARS.map((star, i) => (
        <ConstellationStar
          key={i}
          star={star}
          index={i}
          isConnected={i < connectedCount}
          isNext={i === connectedCount}
          onClick={() => onStarClick(i)}
        />
      ))}

      {/* Active fantasy text */}
      <AnimatePresence>
        {activeFantasy && (
          <motion.div
            key={activeFantasy.key}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-30 pointer-events-none px-4"
            style={{
              left: `${activeFantasy.x}%`,
              top: `${activeFantasy.y}%`,
              transform: 'translate(-50%, calc(-100% - 24px))',
              maxWidth: 'min(440px, 80vw)',
            }}
          >
            <p
              className="font-serif italic text-stone-50 text-base md:text-xl text-center leading-relaxed"
              style={{
                textShadow: '0 0 14px rgba(0,0,0,0.95), 0 0 28px rgba(180,200,240,0.5)',
              }}
            >
              {activeFantasy.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── HEARTBEAT ──────────────────────────────────────────────────
function Heartbeat({ scale }) {
  return (
    <div
      className="absolute pointer-events-none z-[3]"
      style={{
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Outer ripple */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%', top: '50%',
          transform: `translate(-50%, -50%) scale(${scale})`,
          width: '120px',
          height: '120px',
          background: 'radial-gradient(circle, rgba(220,80,80,0.18) 0%, rgba(220,80,80,0.05) 50%, transparent 80%)',
          filter: 'blur(8px)',
          transition: 'transform 0.05s linear',
        }}
      />
      {/* Inner glow */}
      <div
        className="absolute rounded-full"
        style={{
          left: '50%', top: '50%',
          transform: `translate(-50%, -50%) scale(${scale})`,
          width: '40px',
          height: '40px',
          background: 'radial-gradient(circle, rgba(255,140,140,0.6) 0%, rgba(220,80,80,0.3) 50%, transparent 100%)',
          filter: 'blur(4px)',
          transition: 'transform 0.05s linear',
        }}
      />
      {/* Core dot */}
      <div
        className="rounded-full"
        style={{
          width: '10px',
          height: '10px',
          background: 'radial-gradient(circle, #ff8080 0%, #d04040 100%)',
          boxShadow: '0 0 12px 2px rgba(255,120,120,0.7)',
          transform: `scale(${scale})`,
          transition: 'transform 0.05s linear',
        }}
      />
    </div>
  );
}

// ── CONSTELLATION STAR ─────────────────────────────────────────
function ConstellationStar({ star, index, isConnected, isNext, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={
        isConnected
          ? { opacity: 1, scale: 1 }
          : isNext
          ? { opacity: 1, scale: 1 }
          : { opacity: 0.45, scale: 0.85 }
      }
      transition={{ duration: 1.5, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="absolute z-10"
      style={{
        left: `${star.x}%`,
        top: `${star.y}%`,
        transform: 'translate(-50%, -50%)',
        cursor: isNext ? 'pointer' : 'default',
        pointerEvents: isNext ? 'auto' : 'none',
      }}
      onClick={isNext ? onClick : undefined}
    >
      {/* Hover hint glow on the next star */}
      {isNext && (
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute rounded-full"
          style={{
            left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '40px',
            height: '40px',
            background: 'radial-gradient(circle, rgba(220,220,255,0.4) 0%, transparent 70%)',
            filter: 'blur(6px)',
          }}
        />
      )}

      {/* Connected glow halo */}
      {isConnected && (
        <div
          className="absolute rounded-full"
          style={{
            left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '24px',
            height: '24px',
            background: 'radial-gradient(circle, rgba(180,200,240,0.5) 0%, transparent 80%)',
            filter: 'blur(4px)',
          }}
        />
      )}

      {/* Star core */}
      <div
        className="rounded-full"
        style={{
          width: isConnected ? '6px' : isNext ? '5px' : '3px',
          height: isConnected ? '6px' : isNext ? '5px' : '3px',
          background: isConnected
            ? 'radial-gradient(circle, #ffffff 0%, #c0d0ff 70%, #8090c0 100%)'
            : isNext
            ? 'radial-gradient(circle, #ffffff 0%, #d8d8e8 100%)'
            : '#aaaacc',
          boxShadow: isConnected
            ? '0 0 12px 3px rgba(220,220,255,0.7), 0 0 24px 6px rgba(180,200,240,0.3)'
            : isNext
            ? '0 0 8px 2px rgba(220,220,255,0.6)'
            : '0 0 4px 1px rgba(180,180,220,0.3)',
        }}
      />
    </motion.div>
  );
}

// ── REVEAL SCENE — silhouette glows blue, then fades ──────────
function RevealScene() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-20 pointer-events-none"
    >
      {/* All star halos glowing blue */}
      {STARS.map((star, i) => (
        <motion.div
          key={i}
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: [1, 1.3, 1.15], opacity: [1, 1, 0.85] }}
          transition={{ duration: 4, ease: 'easeOut' }}
          className="absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="rounded-full"
            style={{
              width: '12px',
              height: '12px',
              background: 'radial-gradient(circle, #ffffff 0%, #6090ff 70%, #4060c0 100%)',
              boxShadow: '0 0 24px 8px rgba(100,140,255,0.7), 0 0 48px 16px rgba(60,100,200,0.4)',
            }}
          />
        </motion.div>
      ))}

      {/* Connection lines all glowing blue */}
      <svg
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        {STARS.slice(1).map((star, i) => {
          const prev = STARS[i];
          return (
            <motion.line
              key={`reveal-line-${i}`}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: [0.7, 1, 0.85] }}
              transition={{ duration: 3, ease: 'easeOut' }}
              x1={prev.x}
              y1={prev.y}
              x2={star.x}
              y2={star.y}
              stroke="rgba(120,160,255,0.9)"
              strokeWidth="0.25"
              vectorEffect="non-scaling-stroke"
              style={{ filter: 'drop-shadow(0 0 4px rgba(100,140,255,0.7))' }}
            />
          );
        })}
      </svg>

      {/* Soft blue glow around the whole figure */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0.3] }}
        transition={{ duration: 4, ease: 'easeOut' }}
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '55%',
          transform: 'translate(-50%, -50%)',
          width: '40vmin',
          height: '70vmin',
          background: 'radial-gradient(ellipse, rgba(100,140,220,0.3) 0%, rgba(80,120,200,0.15) 50%, transparent 80%)',
          filter: 'blur(30px)',
        }}
      />

      {/* Final lines */}
      <div className="absolute inset-0 z-30 flex items-end justify-center pb-16 px-6">
        <div className="text-center max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: 4, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-lg md:text-xl leading-relaxed"
            style={{ textShadow: '0 0 18px rgba(0,0,0,0.95), 0 0 36px rgba(120,160,255,0.4)' }}
          >
            I drew you in the sky every night.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: 6.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-lg md:text-xl leading-relaxed mt-2"
            style={{ textShadow: '0 0 18px rgba(0,0,0,0.95), 0 0 36px rgba(120,160,255,0.4)' }}
          >
            you never saw the constellation.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.5, delay: 9, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-50 text-xl md:text-2xl leading-relaxed mt-4"
            style={{ textShadow: '0 0 22px rgba(120,160,255,0.5), 0 0 44px rgba(0,0,0,0.95)' }}
          >
            but I named it after you.
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

// ── END SCREEN ─────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ background: '#02030a' }}
    >
      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            className="font-mono text-[11px] tracking-[0.4em] text-stone-300 hover:text-stone-100 transition-colors pointer-events-auto"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
