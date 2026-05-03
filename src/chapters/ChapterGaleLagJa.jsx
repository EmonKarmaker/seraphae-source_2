import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import danceImage from '../assets/galelagja.png';

/**
 * ChapterGaleLagJa (Chapter 3) — "Gale Lag Ja"
 *
 * The real still from the song. Animated subtly:
 *   - Slow Ken Burns drift toward the couple
 *   - Rain particles overlaid
 *   - Drifting dust motes
 *   - Color grade for site cohesion
 *   - Vignette
 *   - Gentle breath scale
 *
 * The text speaks at four moments:
 *   - opening: "this should have been us"
 *   - middle: "I learned the song"
 *   - middle: "I never asked you to dance"
 *   - end: "every time it plays, I'm here"
 */

export default function ChapterGaleLagJa({ onComplete }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [phase, setPhase] = useState('loading');
  // phases: loading -> opening -> body1 -> body2 -> ending -> end

  useEffect(() => {
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageLoaded(true); // proceed anyway
    img.src = danceImage;
  }, []);

  useEffect(() => {
    if (!imageLoaded) return;
    const t1 = setTimeout(() => setPhase('opening'), 500);
    const t2 = setTimeout(() => setPhase('body1'), 9000);   // 8.5s on opening
    const t3 = setTimeout(() => setPhase('body2'), 18000);  // 9s on body1
    const t4 = setTimeout(() => setPhase('ending'), 27000); // 9s on body2
    const t5 = setTimeout(() => setPhase('end'), 36000);    // 9s on ending
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); };
  }, [imageLoaded]);

  return (
    <div className="page-stage" style={{ background: '#000', overflow: 'hidden' }}>
      {/* Loading state */}
      {!imageLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-serif italic text-stone-500 text-sm tracking-widest">
            remembering...
          </p>
        </div>
      )}

      {/* The image with Ken Burns motion */}
      <BackgroundImage phase={phase} imageLoaded={imageLoaded} />

      {/* Rain particles */}
      {imageLoaded && <RainParticles />}

      {/* Dust motes / glowing particles */}
      {imageLoaded && <DustMotes />}

      {/* Color grade and vignette */}
      {imageLoaded && (
        <>
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,10,30,0.25) 0%, rgba(10,5,15,0.05) 30%, rgba(10,5,15,0.05) 70%, rgba(0,0,0,0.5) 100%)',
              mixBlendMode: 'multiply',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)',
            }}
          />
          {/* Subtle warm tint */}
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background:
                'radial-gradient(ellipse at 50% 60%, rgba(255,180,120,0.04) 0%, transparent 60%)',
              mixBlendMode: 'screen',
            }}
          />
        </>
      )}

      {/* Lyrics / text overlay */}
      <TextNarrative phase={phase} />

      {/* End screen with continue button */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ─── BACKGROUND IMAGE WITH KEN BURNS ────────────────────────────────
function BackgroundImage({ phase, imageLoaded }) {
  // The image has the couple roughly in horizontal center, vertical center
  // We drift slowly toward them, with subtle scale changes by phase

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

  // Ken Burns: scale grows slowly from 1.0 to ~1.15 over the chapter, with origin near center
  // Plus a very gentle breath
  const baseScale = 1.0 + Math.min(time / 36, 1) * 0.15;
  const breathScale = 1 + Math.sin(time * 0.4) * 0.005;
  const scale = baseScale * breathScale;

  // Ken Burns also has a slight horizontal drift to the right (toward them)
  // and slight vertical drift up
  const driftX = -Math.min(time / 36, 1) * 1.5; // drift left a bit (showing more right side)
  const driftY = -Math.min(time / 36, 1) * 0.8;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: imageLoaded ? 1 : 0 }}
      transition={{ duration: 3.5, ease: 'easeOut' }}
      className="absolute inset-0"
      style={{
        backgroundImage: `url(${danceImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: `scale(${scale}) translate(${driftX}%, ${driftY}%)`,
        transformOrigin: '50% 55%',
        willChange: 'transform',
      }}
    />
  );
}

// ─── RAIN PARTICLES ─────────────────────────────────────────────────
function RainParticles() {
  // Rain is already in the photo, but adding subtle animated streaks
  // makes it feel alive. Using DOM for simplicity.

  const drops = Array.from({ length: 80 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 3,
    duration: 0.8 + Math.random() * 0.7,
    length: 14 + Math.random() * 22,
    opacity: 0.15 + Math.random() * 0.25,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
      {drops.map((d) => (
        <motion.div
          key={d.id}
          initial={{ y: '-20vh', opacity: 0 }}
          animate={{ y: '120vh', opacity: [0, d.opacity, d.opacity, 0] }}
          transition={{
            duration: d.duration,
            delay: d.delay,
            repeat: Infinity,
            repeatDelay: Math.random() * 0.5,
            ease: 'linear',
            times: [0, 0.1, 0.9, 1],
          }}
          className="absolute"
          style={{
            left: `${d.x}%`,
            width: '1px',
            height: `${d.length}px`,
            background: 'linear-gradient(180deg, transparent, rgba(220,210,230,0.6), transparent)',
            filter: 'blur(0.3px)',
          }}
        />
      ))}
    </div>
  );
}

// ─── DUST MOTES / GLOWING PARTICLES ─────────────────────────────────
function DustMotes() {
  const motes = Array.from({ length: 18 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 8,
    duration: 25 + Math.random() * 15,
    size: 1 + Math.random() * 2,
    drift: (Math.random() - 0.5) * 40,
    color: i % 3 === 0 ? '#ffd49a' : i % 3 === 1 ? '#d8b8e8' : '#fff5dc',
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
      {motes.map((m) => (
        <motion.div
          key={m.id}
          initial={{ y: '110vh', x: 0, opacity: 0 }}
          animate={{
            y: '-20vh',
            x: m.drift,
            opacity: [0, 0.6, 0.6, 0],
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: 'linear',
            times: [0, 0.1, 0.9, 1],
          }}
          className="absolute rounded-full"
          style={{
            left: `${m.x}%`,
            width: `${m.size}px`,
            height: `${m.size}px`,
            background: m.color,
            boxShadow: `0 0 6px 2px ${m.color}77`,
            filter: 'blur(0.4px)',
          }}
        />
      ))}
    </div>
  );
}

// ─── TEXT NARRATIVE ─────────────────────────────────────────────────
function TextNarrative({ phase }) {
  return (
    <div className="absolute inset-0 z-30 pointer-events-none">
      {/* Opening line - top center */}
      <AnimatePresence>
        {phase === 'opening' && (
          <motion.div
            initial={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[12%] left-1/2 -translate-x-1/2 px-6 text-center"
          >
            <p
              className="font-serif italic text-stone-100 text-2xl md:text-3xl tracking-wide"
              style={{ textShadow: '0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(0,0,0,0.7)' }}
            >
              this should have been us.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body 1 - bottom-left */}
      <AnimatePresence>
        {phase === 'body1' && (
          <motion.div
            initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[18%] left-[8%] max-w-md"
          >
            <p
              className="font-serif italic text-stone-100 text-xl md:text-2xl leading-relaxed"
              style={{ textShadow: '0 0 16px rgba(0,0,0,0.95), 0 0 32px rgba(0,0,0,0.6)' }}
            >
              I learned the song.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body 2 - bottom-right */}
      <AnimatePresence>
        {phase === 'body2' && (
          <motion.div
            initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[18%] right-[8%] max-w-md text-right"
          >
            <p
              className="font-serif italic text-stone-100 text-xl md:text-2xl leading-relaxed"
              style={{ textShadow: '0 0 16px rgba(0,0,0,0.95), 0 0 32px rgba(0,0,0,0.6)' }}
            >
              I never asked you to dance.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ending line - center */}
      <AnimatePresence>
        {phase === 'ending' && (
          <motion.div
            initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[18%] left-1/2 -translate-x-1/2 px-6 text-center max-w-2xl"
          >
            <p
              className="font-serif italic text-stone-50 text-2xl md:text-3xl leading-relaxed"
              style={{
                textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(0,0,0,0.7), 0 0 64px rgba(255,200,140,0.25)',
              }}
            >
              every time it plays,
              <br />
              <span className="text-stone-100">I am still here.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── END SCREEN ─────────────────────────────────────────────────────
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
      transition={{ duration: 4 }}
      className="absolute inset-0 z-40 pointer-events-none flex flex-col items-center justify-center px-6"
    >
      {/* Heavier black overlay so the text breathes */}
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.55)' }}
      />

      <motion.p
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 5, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 font-serif italic text-stone-100 text-2xl md:text-4xl text-center max-w-2xl leading-relaxed"
        style={{
          textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(255,200,140,0.18)',
        }}
      >
        I will always want
        <br />
        to recreate this song with you.
      </motion.p>

      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            className="relative z-10 mt-24 font-mono text-[11px] tracking-[0.4em] text-stone-300 hover:text-stone-100 transition-colors pointer-events-auto"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
