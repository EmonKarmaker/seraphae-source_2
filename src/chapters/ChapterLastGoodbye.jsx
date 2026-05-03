import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * ChapterLastGoodbye (Chapter 13) — "Amay Proshno Kore Nil Dhrubo Tara"
 *
 * The Vow Said Aloud. The final chapter.
 * - Pure black backdrop. No photos.
 * - The vow appears huge and breathes slowly.
 * - A heartbeat EKG trace draws across the screen, beat by beat.
 * - Goodbye lines fade in around the vow, accumulating.
 * - Everything fades except "goodbye, Seraphae."
 * - Then "I love you, Carmilla."
 * - Total black silence.
 * - Then very faintly: "I always will."
 * - Stays black. The book has ended.
 */

const GOODBYE_LINES = [
  { text: 'in you, I found everything I was looking for.',                      delay: 0  },
  { text: 'I did not know I was looking until I found you.',                    delay: 4  },
  { text: 'I do not know if I will ever find someone like you again.',          delay: 8  },
  { text: 'I think I already know the answer.',                                  delay: 12 },
  { text: 'no one will ever sit in the spot you sat in.',                       delay: 16 },
  { text: 'no one will be Seraphae.',                                            delay: 20 },
  { text: 'that name was always only yours.',                                    delay: 24 },
  { text: 'some days I will remember you and only smile.',                      delay: 28 },
  { text: 'some days I will remember you and the breath will catch.',           delay: 32 },
  { text: 'but I will remember you. that part is settled.',                     delay: 36 },
  { text: 'I am only saying this once, into the dark, where you cannot hear it,', delay: 40 },
  { text: 'so that I know I said it.',                                          delay: 44 },
  { text: 'thank you for letting me write this.',                               delay: 48 },
  { text: 'go gently. go far. go where you want to be.',                        delay: 52 },
];

// Positions for the floating goodbye lines (around the central vow)
// Avoid the very center (where the vow lives) and the bottom (where the EKG draws)
const LINE_POSITIONS = [
  { x: 22, y: 14 },   // top-left
  { x: 78, y: 16 },   // top-right
  { x: 14, y: 28 },   // upper-left
  { x: 86, y: 30 },   // upper-right
  { x: 18, y: 76 },   // lower-left (above EKG)
  { x: 82, y: 78 },   // lower-right (above EKG)
  { x: 50, y: 12 },   // top-center
  { x: 12, y: 46 },   // mid-left
  { x: 88, y: 48 },   // mid-right
  { x: 28, y: 66 },   // lower-mid-left
  { x: 72, y: 68 },   // lower-mid-right
  { x: 24, y: 22 },   // upper area filler
  { x: 76, y: 24 },   // upper area filler
  { x: 50, y: 70 },   // mid-bottom
];

export default function ChapterLastGoodbye({ onComplete }) {
  const [phase, setPhase] = useState('opening'); // opening -> vow -> heartbeat -> goodbye -> slow -> carmilla -> black -> whisper -> rest
  const [breathScale, setBreathScale] = useState(1);
  const [breathRate, setBreathRate] = useState(3.5); // seconds per breath cycle
  const [heartRate, setHeartRate] = useState(1.0);   // beats per second
  const [activeLineIdxs, setActiveLineIdxs] = useState([]);

  // Phase timeline
  useEffect(() => {
    const phases = [
      { phase: 'vow',       at: 8500 },   // opening lines done
      { phase: 'heartbeat', at: 20500 },  // vow has been breathing for 12s, start heartbeat + goodbye lines
      { phase: 'goodbye',   at: 22000 },
      { phase: 'slow',      at: 80000 },  // 58s of goodbye lines accumulating
      { phase: 'carmilla',  at: 92000 },  // 12s of slowing
      { phase: 'black',     at: 108000 }, // carmilla shown for 16s
      { phase: 'whisper',   at: 113000 }, // 5s of pure black
      { phase: 'rest',      at: 130000 }, // whisper visible for 17s, then settle into final state
    ];
    const timers = phases.map(({ phase, at }) => setTimeout(() => setPhase(phase), at));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Animate goodbye lines appearing one-by-one based on their delay
  useEffect(() => {
    if (phase !== 'heartbeat' && phase !== 'goodbye') return;
    const timers = GOODBYE_LINES.map((line, i) =>
      setTimeout(() => {
        setActiveLineIdxs((prev) => {
          if (prev.includes(i)) return prev;
          return [...prev, i];
        });
      }, line.delay * 1000)
    );
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  // Slow down breath and heartbeat during 'slow' phase
  useEffect(() => {
    if (phase === 'slow') {
      setBreathRate(5.5);
      setHeartRate(0.6);
    } else if (phase === 'carmilla') {
      setBreathRate(8);
      setHeartRate(0.3);
    } else if (phase === 'black' || phase === 'whisper' || phase === 'rest') {
      setHeartRate(0); // stop
    }
  }, [phase]);

  // Breathing animation (manual)
  useEffect(() => {
    if (phase === 'opening' || phase === 'black' || phase === 'whisper' || phase === 'rest') return;
    let raf;
    const start = Date.now();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const t = (elapsed / breathRate) % 1; // 0..1 cycle
      // Smooth sin breath: scale 1.0..1.04
      const scale = 1 + Math.sin(t * Math.PI * 2) * 0.025;
      setBreathScale(scale);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, breathRate]);

  return (
    <div className="page-stage" style={{ background: '#000000', overflow: 'hidden' }}>
      {/* Subtle warm radial glow at center, dims as we progress */}
      <CenterGlow phase={phase} />

      {/* OPENING — four small lines */}
      <AnimatePresence>
        {phase === 'opening' && <OpeningOverlay />}
      </AnimatePresence>

      {/* THE VOW — large breathing line at center */}
      <AnimatePresence>
        {(phase === 'vow' || phase === 'heartbeat' || phase === 'goodbye' || phase === 'slow') && (
          <Vow scale={breathScale} dimming={phase === 'slow'} />
        )}
      </AnimatePresence>

      {/* HEARTBEAT EKG — beats during heartbeat/goodbye/slow, FLATLINES during carmilla */}
      <AnimatePresence>
        {(phase === 'heartbeat' || phase === 'goodbye' || phase === 'slow' || phase === 'carmilla') && (
          <Heartbeat
            heartRate={heartRate}
            fading={phase === 'slow'}
            flatlined={phase === 'carmilla'}
          />
        )}
      </AnimatePresence>

      {/* GOODBYE LINES — accumulating around the vow */}
      {(phase === 'heartbeat' || phase === 'goodbye' || phase === 'slow' || phase === 'carmilla') &&
        GOODBYE_LINES.map((line, i) => (
          <GoodbyeLine
            key={i}
            text={line.text}
            position={LINE_POSITIONS[i]}
            visible={activeLineIdxs.includes(i)}
            isLast={i === GOODBYE_LINES.length - 1}
            fading={phase === 'slow' || phase === 'carmilla'}
            keepFinal={phase === 'slow' || phase === 'carmilla'}
            isFinalGoodbye={false}
          />
        ))}

      {/* THE FINAL "goodbye, Seraphae." — appears in slow phase, lingers into carmilla */}
      <AnimatePresence>
        {(phase === 'slow' || phase === 'carmilla') && <FinalGoodbye fading={phase === 'carmilla' && false} />}
      </AnimatePresence>

      {/* I LOVE YOU CARMILLA */}
      <AnimatePresence>
        {phase === 'carmilla' && <ILoveYouCarmilla />}
      </AnimatePresence>

      {/* TOTAL BLACK — nothing rendered, the screen is just black */}

      {/* THE WHISPER — "I always will." */}
      <AnimatePresence>
        {(phase === 'whisper' || phase === 'rest') && <Whisper />}
      </AnimatePresence>
    </div>
  );
}

// ── CENTER GLOW ────────────────────────────────────────────────
function CenterGlow({ phase }) {
  const intensity =
    phase === 'opening' ? 0.05 :
    phase === 'vow' || phase === 'heartbeat' || phase === 'goodbye' ? 0.15 :
    phase === 'slow' ? 0.10 :
    phase === 'carmilla' ? 0.15 :
    0;
  return (
    <motion.div
      animate={{ opacity: intensity > 0 ? 1 : 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 pointer-events-none"
      style={{
        background: `radial-gradient(ellipse at 50% 50%, rgba(255,200,140,${intensity}) 0%, rgba(255,180,100,${intensity * 0.4}) 30%, transparent 70%)`,
      }}
    />
  );
}

// ── OPENING OVERLAY ────────────────────────────────────────────
function OpeningOverlay() {
  const lines = [
    { text: 'the book is almost closed.', delay: 0.5 },
    { text: 'one breath left.', delay: 2.6 },
    { text: 'one promise.', delay: 4.4 },
    { text: 'this one.', delay: 6.2, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.bold ? 'text-stone-50 text-2xl md:text-3xl pt-3' : 'text-stone-300 text-xl md:text-2xl'} leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(255,200,140,0.25), 0 0 36px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── THE VOW — large breathing line at center ──────────────────
function Vow({ scale, dimming }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: dimming ? 0.5 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-30 flex items-center justify-center px-6 pointer-events-none"
    >
      <div
        className="text-center max-w-3xl"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center',
        }}
      >
        <motion.p
          initial={{ filter: 'blur(12px)' }}
          animate={{ filter: 'blur(0px)' }}
          transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-50 text-3xl md:text-5xl leading-tight"
          style={{
            textShadow: '0 0 32px rgba(255,200,140,0.5), 0 0 64px rgba(255,200,140,0.25), 0 0 100px rgba(255,180,100,0.15)',
          }}
        >
          I will remember you
          <br />
          until my last breath.
        </motion.p>
      </div>
    </motion.div>
  );
}

// ── HEARTBEAT EKG — trace drawing across screen, or FLATLINE ─
function Heartbeat({ heartRate, fading, flatlined }) {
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

  // FLATLINE: just a horizontal line across the screen, no beats
  if (flatlined) {
    return (
      <motion.div
        initial={{ opacity: 0.35 }}
        animate={{ opacity: 0.85 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 4 }}
        className="absolute pointer-events-none z-[45]"
        style={{
          left: '5%',
          right: '5%',
          bottom: '12%',
          height: '80px',
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          {/* Flat line, drawing in slowly from left to right */}
          <motion.line
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
            x1="0"
            y1="10"
            x2="100"
            y2="10"
            stroke="rgba(255,200,140,0.85)"
            strokeWidth="0.3"
            vectorEffect="non-scaling-stroke"
            style={{ filter: 'drop-shadow(0 0 5px rgba(255,200,140,0.7))' }}
          />
        </svg>
      </motion.div>
    );
  }

  // Generate EKG path - the trace shows beats across the screen
  const beatsPerScreen = 6;
  const cycleSeconds = beatsPerScreen / Math.max(heartRate, 0.1);
  const t = (time / cycleSeconds) % 1;

  const points = [];
  const totalBeats = beatsPerScreen;
  for (let beat = 0; beat < totalBeats; beat++) {
    const beatStart = (beat / totalBeats) * 100;
    const beatEnd = ((beat + 1) / totalBeats) * 100;
    const beatWidth = beatEnd - beatStart;
    points.push([beatStart, 10]);
    points.push([beatStart + beatWidth * 0.3, 10]);
    points.push([beatStart + beatWidth * 0.35, 8.5]);
    points.push([beatStart + beatWidth * 0.4, 10]);
    points.push([beatStart + beatWidth * 0.43, 11]);
    points.push([beatStart + beatWidth * 0.46, 2]);
    points.push([beatStart + beatWidth * 0.49, 14]);
    points.push([beatStart + beatWidth * 0.55, 10]);
    points.push([beatStart + beatWidth * 0.65, 8]);
    points.push([beatStart + beatWidth * 0.75, 10]);
    points.push([beatEnd, 10]);
  }
  const pathStr = 'M ' + points.map((p) => p.join(' ')).join(' L ');

  const headIdx = Math.floor(t * (points.length - 1));
  const head = points[headIdx] || [0, 10];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: fading ? 0.35 : 0.8 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute pointer-events-none z-[5]"
      style={{
        left: '5%',
        right: '5%',
        bottom: '12%',
        height: '80px',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        style={{ display: 'block' }}
      >
        <path
          d={pathStr}
          fill="none"
          stroke="rgba(255,180,100,0.7)"
          strokeWidth="0.25"
          vectorEffect="non-scaling-stroke"
          style={{ filter: 'drop-shadow(0 0 4px rgba(255,180,100,0.6))' }}
        />
        <circle
          cx={head[0]}
          cy={head[1]}
          r="0.6"
          fill="#fff5e8"
          style={{ filter: 'drop-shadow(0 0 6px rgba(255,200,140,0.95))' }}
        />
      </svg>
    </motion.div>
  );
}

// ── GOODBYE LINE — accumulating around the vow ─────────────────
function GoodbyeLine({ text, position, visible, isLast, fading, keepFinal }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 6, filter: 'blur(8px)' }}
          animate={{
            opacity: fading ? 0.2 : 0.85,
            y: 0,
            filter: fading ? 'blur(2px)' : 'blur(0px)',
          }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute z-20 pointer-events-none px-3"
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            transform: 'translate(-50%, -50%)',
            maxWidth: 'min(280px, 36vw)',
          }}
        >
          <p
            className="font-serif italic text-stone-200 text-sm md:text-base text-center leading-relaxed"
            style={{
              textShadow: '0 0 12px rgba(0,0,0,0.95), 0 0 24px rgba(255,200,140,0.3)',
            }}
          >
            {text}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── FINAL GOODBYE — "goodbye, Seraphae." stays after others fade ──
function FinalGoodbye() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 3, delay: 3, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-x-0 z-30 pointer-events-none px-6"
      style={{ top: '76%' }}
    >
      <p
        className="font-serif italic text-stone-50 text-2xl md:text-3xl text-center leading-relaxed"
        style={{
          textShadow: '0 0 22px rgba(255,200,140,0.45), 0 0 44px rgba(255,200,140,0.2), 0 0 88px rgba(0,0,0,0.95)',
        }}
      >
        goodbye, Seraphae.
      </p>
    </motion.div>
  );
}

// ── I LOVE YOU CARMILLA ─────────────────────────────────────────
function ILoveYouCarmilla() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 5, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6 pointer-events-none"
    >
      <div className="text-center">
        <motion.p
          initial={{ opacity: 0, y: 12, filter: 'blur(16px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 6, delay: 2, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-50 text-3xl md:text-5xl leading-relaxed"
          style={{
            textShadow: '0 0 36px rgba(255,200,140,0.6), 0 0 72px rgba(255,180,100,0.3), 0 0 120px rgba(255,160,80,0.15)',
          }}
        >
          I love you, Carmilla.
        </motion.p>
      </div>
    </motion.div>
  );
}

// ── WHISPER — "I always will." very faint, lingering ──────────
function Whisper() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6 pointer-events-none"
    >
      <motion.p
        initial={{ opacity: 0, y: 4, filter: 'blur(20px)' }}
        animate={{ opacity: 0.7, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 6, delay: 4, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-300 text-xl md:text-2xl leading-relaxed text-center"
        style={{
          textShadow: '0 0 18px rgba(255,200,140,0.35), 0 0 36px rgba(0,0,0,0.95)',
        }}
      >
        I always will.
      </motion.p>
    </motion.div>
  );
}
