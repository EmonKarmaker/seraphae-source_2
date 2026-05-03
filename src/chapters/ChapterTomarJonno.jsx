import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import duCampus from '../assets/du-campus.jpg';
import bashundhara from '../assets/bashundhara.jpg';
import hatirjheel from '../assets/hatirjheel.jpg';

/**
 * ChapterTomarJonno — "Tomar Jonno" (Arnob)
 *
 * The Daydream: three rainy Dhaka photos appear in sepia. Wherever her cursor
 * moves on each photo, color blooms briefly — like the fantasy of being there
 * with her flickers alive only when she's looking. When she stops, it fades.
 *
 * Three panels:
 *   1. DU campus  — intimate, where it would have started
 *   2. Bashundhara — the long walk, the orange krishnachura sky
 *   3. Hatirjheel  — the crowd, the umbrellas, the unwitnessed kiss
 *
 * Final card: "none of these places knew us. I knew us in them anyway."
 */

const PANELS = [
  {
    id: 0,
    image: duCampus,
    location: 'Dhaka University',
    fragments: [
      { x: 30, y: 60, text: 'we would have started here.' },
      { x: 65, y: 45, text: 'your saree wet at the hem.' },
      { x: 50, y: 75, text: 'you would not have minded.' },
    ],
  },
  {
    id: 1,
    image: bashundhara,
    location: 'Bashundhara',
    fragments: [
      { x: 25, y: 55, text: 'we would have walked further than we should.' },
      { x: 70, y: 50, text: 'the krishnachura would have been heavy with rain.' },
      { x: 45, y: 70, text: 'I would have given you the kathgolap somewhere here.' },
    ],
  },
  {
    id: 2,
    image: hatirjheel,
    location: 'Hatirjheel',
    fragments: [
      { x: 25, y: 60, text: 'this is where the rain would have caught us properly.' },
      { x: 50, y: 50, text: 'we would have shared an umbrella with two colors.' },
      { x: 75, y: 65, text: 'a rickshaw would have stopped on its own.' },
      { x: 50, y: 80, text: 'the rain would have hidden the kiss.' },
    ],
  },
];

export default function ChapterTomarJonno({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> panel-0 -> panel-1 -> panel-2 -> end
  const [imagesLoaded, setImagesLoaded] = useState({ 0: false, 1: false, 2: false });

  // Preload all 3 images
  useEffect(() => {
    PANELS.forEach((p) => {
      const img = new Image();
      img.onload = () => setImagesLoaded((s) => ({ ...s, [p.id]: true }));
      img.onerror = () => setImagesLoaded((s) => ({ ...s, [p.id]: true }));
      img.src = p.image;
    });
  }, []);

  // After intro plays, go to first panel
  useEffect(() => {
    if (phase === 'intro' && imagesLoaded[0]) {
      const t = setTimeout(() => setPhase('panel-0'), 6500);
      return () => clearTimeout(t);
    }
  }, [phase, imagesLoaded]);

  const advancePanel = () => {
    if (phase === 'panel-0') setPhase('panel-1');
    else if (phase === 'panel-1') setPhase('panel-2');
    else if (phase === 'panel-2') setPhase('end');
  };

  return (
    <div className="page-stage" style={{ background: '#050306', overflow: 'hidden' }}>
      {/* Intro */}
      <AnimatePresence>
        {phase === 'intro' && (
          <IntroOverlay imagesLoaded={imagesLoaded[0]} />
        )}
      </AnimatePresence>

      {/* Three panels — only one rendered at a time */}
      {PANELS.map((panel) => {
        const panelKey = `panel-${panel.id}`;
        if (phase !== panelKey) return null;
        return (
          <DaydreamPanel
            key={panel.id}
            panel={panel}
            onContinue={advancePanel}
            isLast={panel.id === PANELS.length - 1}
          />
        );
      })}

      {/* End card */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>

      {/* Persistent rain on top of everything (subtle, doesn't override panel rain) */}
      {/* Rain is rendered inside each panel for proper layering */}
    </div>
  );
}

// ─── INTRO OVERLAY ──────────────────────────────────────────────────
function IntroOverlay({ imagesLoaded }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2.5 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: '#050306' }}
    >
      {/* Rain on the intro too */}
      <RainOverlay opacity={0.4} />

      {!imagesLoaded ? (
        <p className="font-serif italic text-stone-500 text-sm tracking-widest">
          gathering the rain...
        </p>
      ) : (
        <>
          <motion.p
            initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 3, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-xl md:text-2xl text-center max-w-2xl leading-relaxed mb-8 relative z-10"
            style={{ textShadow: '0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(80,120,180,0.2)' }}
          >
            this never happened.
            <br />
            but I rehearsed it many times.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            transition={{ duration: 2, delay: 3.5 }}
            className="font-serif italic text-blue-200 text-sm md:text-base text-center relative z-10"
            style={{ textShadow: '0 0 16px rgba(80,120,180,0.5)' }}
          >
            move your cursor across each scene.
            <br />
            <span className="text-stone-400 text-xs">color comes back where you look.</span>
          </motion.p>
        </>
      )}
    </motion.div>
  );
}

// ─── DAYDREAM PANEL — one full-screen photo with cursor color bloom ─
function DaydreamPanel({ panel, onContinue, isLast }) {
  const [cursor, setCursor] = useState({ x: -1000, y: -1000, active: false });
  const [discovered, setDiscovered] = useState(new Set());
  const [showContinue, setShowContinue] = useState(false);
  const [time, setTime] = useState(0);
  const stageRef = useRef(null);

  // Animation clock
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

  // Cursor tracking (relative to viewport in %)
  useEffect(() => {
    const handleMove = (e) => {
      const cx = (e.clientX / window.innerWidth) * 100;
      const cy = (e.clientY / window.innerHeight) * 100;
      setCursor({ x: cx, y: cy, active: true });
    };
    const handleTouch = (e) => {
      if (e.touches[0]) {
        const cx = (e.touches[0].clientX / window.innerWidth) * 100;
        const cy = (e.touches[0].clientY / window.innerHeight) * 100;
        setCursor({ x: cx, y: cy, active: true });
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleTouch);
    window.addEventListener('touchstart', handleTouch);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, []);

  // Detect fragment discovery — when cursor is within ~12% of a fragment, it's discovered
  useEffect(() => {
    if (!cursor.active) return;
    panel.fragments.forEach((frag) => {
      const dx = cursor.x - frag.x;
      const dy = cursor.y - frag.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 12 && !discovered.has(frag.text)) {
        setDiscovered((prev) => new Set(prev).add(frag.text));
      }
    });
  }, [cursor.x, cursor.y, cursor.active, panel.fragments, discovered]);

  // Show continue button after she's discovered enough fragments OR after a long time has passed
  useEffect(() => {
    if (discovered.size >= panel.fragments.length) {
      const t = setTimeout(() => setShowContinue(true), 1800);
      return () => clearTimeout(t);
    }
    // Fallback: show continue after 35 seconds even if not all found
    const fallback = setTimeout(() => setShowContinue(true), 35000);
    return () => clearTimeout(fallback);
  }, [discovered.size, panel.fragments.length]);

  // Color bloom radius (% of viewport) — pulse subtly
  const bloomRadius = 22 + Math.sin(time * 1.5) * 2;

  return (
    <motion.div
      ref={stageRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2.5 }}
      className="absolute inset-0 overflow-hidden"
    >
      {/* Layer 1: full-screen sepia/desaturated version of the photo */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${panel.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'grayscale(0.85) sepia(0.25) brightness(0.55) contrast(0.95)',
        }}
      />

      {/* Layer 2: full-color version of the photo, masked by a radial gradient at the cursor */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${panel.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          // Mask: only show the photo where the cursor's gradient is opaque.
          // Use mask-image webkit + standard.
          WebkitMaskImage: cursor.active
            ? `radial-gradient(circle ${bloomRadius}vmax at ${cursor.x}% ${cursor.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 95%)`
            : 'radial-gradient(circle 0vmax at 50% 50%, rgba(0,0,0,0) 100%)',
          maskImage: cursor.active
            ? `radial-gradient(circle ${bloomRadius}vmax at ${cursor.x}% ${cursor.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 95%)`
            : 'radial-gradient(circle 0vmax at 50% 50%, rgba(0,0,0,0) 100%)',
          transition: 'opacity 0.2s',
        }}
      />

      {/* Layer 3: warm tint inside the bloom — adds emotional warmth where she's looking */}
      {cursor.active && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle ${bloomRadius * 0.7}vmax at ${cursor.x}% ${cursor.y}%, rgba(255,180,120,0.15) 0%, transparent 60%)`,
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* Layer 4: animated rain */}
      <RainOverlay opacity={0.55} />

      {/* Layer 5: vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* Location label - top left */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 0.85, x: 0 }}
        transition={{ duration: 2, delay: 1 }}
        className="absolute top-12 left-12 z-30 pointer-events-none"
      >
        <p
          className="font-mono text-[10px] tracking-[0.4em] text-stone-300 uppercase mb-1"
          style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
        >
          panel {panel.id + 1} of {PANELS.length}
        </p>
        <p
          className="font-serif italic text-stone-100 text-lg md:text-xl"
          style={{ textShadow: '0 0 16px rgba(0,0,0,0.95), 0 0 32px rgba(80,120,180,0.3)' }}
        >
          — {panel.location} —
        </p>
      </motion.div>

      {/* Fragment markers — small glowing dots showing where memories are hidden.
          They become visible when cursor approaches but stay subtle. */}
      {panel.fragments.map((frag, i) => {
        const dx = cursor.x - frag.x;
        const dy = cursor.y - frag.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const proximity = Math.max(0, 1 - dist / 25); // 0..1, brighter when close
        const isDiscovered = discovered.has(frag.text);

        return (
          <div
            key={i}
            className="absolute pointer-events-none"
            style={{
              left: `${frag.x}%`,
              top: `${frag.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 25,
            }}
          >
            {/* Soft glow */}
            <div
              className="rounded-full"
              style={{
                width: '14px',
                height: '14px',
                background: 'radial-gradient(circle, rgba(255,220,180,0.9) 0%, rgba(255,180,120,0.5) 40%, transparent 70%)',
                boxShadow: `0 0 ${10 + proximity * 20}px ${3 + proximity * 6}px rgba(255,200,140,${0.4 + proximity * 0.4})`,
                opacity: isDiscovered ? 0.4 : 0.5 + proximity * 0.4,
                transition: 'opacity 0.3s',
              }}
            />
          </div>
        );
      })}

      {/* Discovered fragments displayed at fixed positions, fading in as found */}
      {panel.fragments.map((frag, i) => {
        if (!discovered.has(frag.text)) return null;
        // Position the fragment text near where it was discovered, but inside the screen
        // We use the fragment's defined position directly.
        const offsetY = frag.y > 50 ? -8 : 8;  // place text above or below the dot
        return (
          <motion.div
            key={`text-${i}`}
            initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute pointer-events-none z-30 px-4"
            style={{
              left: `${frag.x}%`,
              top: `${frag.y + offsetY}%`,
              transform: 'translate(-50%, -50%)',
              maxWidth: '320px',
            }}
          >
            <p
              className="font-serif italic text-stone-50 text-base md:text-lg text-center leading-relaxed"
              style={{
                textShadow:
                  '0 0 16px rgba(0,0,0,0.98), 0 0 32px rgba(0,0,0,0.85), 0 0 56px rgba(255,200,140,0.3)',
              }}
            >
              {frag.text}
            </p>
          </motion.div>
        );
      })}

      {/* Counter */}
      <div className="absolute top-12 right-12 z-30 pointer-events-none">
        <p
          className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase opacity-60"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          {discovered.size} / {panel.fragments.length} found
        </p>
      </div>

      {/* Hint at start — fades after a few seconds */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0.5, 0] }}
        transition={{ duration: 8, times: [0, 0.15, 0.7, 1], delay: 1.5 }}
        className="absolute bottom-32 inset-x-0 flex justify-center pointer-events-none z-30 px-6"
      >
        <p
          className="font-serif italic text-stone-300 text-sm text-center"
          style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
        >
          look for the glowing places
        </p>
      </motion.div>

      {/* Continue button */}
      <AnimatePresence>
        {showContinue && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.7, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onContinue}
            whileHover={{ opacity: 1 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 px-8 py-3 font-mono text-[11px] tracking-[0.4em] text-stone-100 z-40 transition-colors"
            style={{
              border: '1px solid rgba(180,210,240,0.4)',
              background: 'rgba(0,0,0,0.4)',
              backdropFilter: 'blur(4px)',
            }}
          >
            {isLast ? 'CONTINUE' : 'NEXT →'}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── RAIN OVERLAY ───────────────────────────────────────────────────
function RainOverlay({ opacity = 0.5 }) {
  // 60 rain streaks falling at varied speeds
  const drops = Array.from({ length: 60 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 0.7 + Math.random() * 0.8,
    length: 18 + Math.random() * 28,
    width: 0.8 + Math.random() * 1,
    op: 0.2 + Math.random() * 0.4,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {drops.map((d) => (
        <motion.div
          key={d.id}
          initial={{ y: '-15vh', opacity: 0 }}
          animate={{ y: '120vh', opacity: [0, d.op * opacity, d.op * opacity, 0] }}
          transition={{
            duration: d.duration,
            delay: d.delay,
            repeat: Infinity,
            repeatDelay: Math.random() * 0.4,
            ease: 'linear',
            times: [0, 0.1, 0.9, 1],
          }}
          className="absolute"
          style={{
            left: `${d.x}%`,
            width: `${d.width}px`,
            height: `${d.length}px`,
            background: 'linear-gradient(180deg, transparent, rgba(220,225,235,0.7), transparent)',
            filter: 'blur(0.4px)',
            transform: 'rotate(8deg)',
          }}
        />
      ))}
    </div>
  );
}

// ─── END SCREEN ─────────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 5500);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: '#050306' }}
    >
      <RainOverlay opacity={0.35} />

      <motion.p
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 5, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-100 text-2xl md:text-3xl text-center max-w-2xl leading-relaxed relative z-10"
        style={{
          textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(80,120,180,0.18)',
        }}
      >
        none of these places knew us.
        <br />
        <span className="text-stone-50">I knew us in them anyway.</span>
      </motion.p>

      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            className="mt-24 font-mono text-[11px] tracking-[0.4em] text-stone-300 hover:text-stone-100 transition-colors pointer-events-auto relative z-10"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
