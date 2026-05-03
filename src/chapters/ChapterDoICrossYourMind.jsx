import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * ChapterDoICrossYourMind (Chapter 13) — "Do I Ever Cross Your Mind" by Sombr
 *
 * The calendar grid that fills with thoughts.
 * - Pure dark backdrop. No photos.
 * - 80-square grid (8 cols × 10 rows roughly, responsive)
 * - Each square is empty until she hovers/touches it.
 * - On hover, the square fills with a faint warm glow + a small moment line appears nearby.
 * - As she fills more, the screen quietly accumulates warmth.
 * - After enough are filled, transition to the question.
 */

// 50 moments + extras for grid extension
const MOMENTS = [
  'a rickshaw passed your area. I thought of you.',
  'a stranger laughed like you. I thought of you.',
  'saw a book you would have finished in three days. I thought of you.',
  'forgot for two hours. remembered. the remembering hurt more.',
  'rain at 9:47pm. I thought of you.',
  'finished my coffee. wanted to text you about it. I thought of you.',
  'someone said your name in a movie. I thought of you.',
  'saw a dog you would have crouched for. I thought of you.',
  'opened your old text. didn\u2019t read it. I thought of you anyway.',
  'woke up. I thought of you.',
  'my mother asked how I was. I thought of you.',
  'the sky was the color of your favorite sweater. I thought of you.',
  'missed a bus. I thought of you.',
  'saw a couple share a milkshake. I thought of you.',
  'got a song stuck in my head. you were in the song. I thought of you.',
  'a child on the bus laughed. I thought of you.',
  'autumn leaves fell. I thought of you.',
  'the chai stall added extra sugar. I thought of you.',
  'walked past a flower seller. lilies. I thought of you.',
  'saw your name in a stranger\u2019s phone. I thought of you.',
  'a girl walked by in green. you wore green that day. I thought of you.',
  'finished a long workday. I thought of you.',
  'started a long workday. I thought of you.',
  'someone played Arnob in a CNG. I thought of you.',
  'looked at the moon. I thought of you.',
  'didn\u2019t sleep. I thought of you.',
  'slept too much. I thought of you when I woke.',
  'opened my notes app to write something else. wrote your name instead.',
  'saw fairy lights on a balcony. I thought of you.',
  'rain on a window. I thought of you.',
  'a girl was crying on the metro. I thought of you.',
  'someone was reading at a cafe alone. I thought of you.',
  'walked past a bakery. red velvet. I thought of you.',
  'saw a feather on the ground. I thought of you.',
  'someone asked me if I was okay. I thought of you.',
  'looked at my phone. no message. I thought of you.',
  'finished the last of something. I thought of you.',
  'started something new. I thought of you.',
  'heard the azan at fajr. I thought of you.',
  'saw a girl your height across the street. for two seconds I forgot we don\u2019t talk anymore.',
  'a streetlight flickered. I thought of you.',
  'saw an old photo by accident. I thought of you for the rest of the day.',
  'made tea. it tasted wrong. I thought of you.',
  'sat in the seat I used to take. I thought of you.',
  'missed a step on the stairs. I thought of you when I caught myself.',
  'someone laughed in a hallway. it sounded almost like you. I thought of you.',
  'walked past your favorite shop. didn\u2019t go in. I thought of you.',
  'saw a couple holding hands at the signal. I thought of you.',
  'cleaned my room. found something of yours. I thought of you.',
  'thought of nothing. that was about you too. I thought of you.',
  // extras — repeats of the universal "I thought of you" wording with different moments
  'someone wrote a poem on the wall. I thought of you.',
  'saw the first star. I thought of you.',
  'forgot what I went to the kitchen for. I thought of you.',
  'noticed the calendar on the wall. I thought of you.',
  'walked the same road we never walked together. I thought of you.',
  'a butterfly. yellow. I thought of you.',
  'sat in silence for ten minutes. all of it was about you.',
  'finished a long phone call with someone else. I thought of you.',
  'saw a cat on a windowsill. I thought of you.',
  'closed my eyes. I thought of you.',
  'tried not to. I thought of you anyway.',
];

const COLS = 10;
const ROWS = 8;
const TOTAL_SQUARES = COLS * ROWS; // 80

export default function ChapterDoICrossYourMind({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> grid -> transition -> question -> end
  const [filled, setFilled] = useState({}); // { index: momentIndex }
  const [activeMoment, setActiveMoment] = useState(null); // { text, x, y } for floating text
  const [questionPhase, setQuestionPhase] = useState('hidden'); // hidden -> showing -> waiting

  // Auto-advance from intro
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('grid'), 8500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // After enough squares are filled OR enough time passes, advance to question
  useEffect(() => {
    if (phase !== 'grid') return;
    const filledCount = Object.keys(filled).length;
    // Advance when she's filled at least 18, after a small grace period
    if (filledCount >= 18) {
      const t = setTimeout(() => setPhase('transition'), 5000);
      return () => clearTimeout(t);
    }
  }, [filled, phase]);

  // Auto-skip if she sits there too long (90s in grid phase)
  useEffect(() => {
    if (phase === 'grid') {
      const t = setTimeout(() => {
        if (Object.keys(filled).length < 18) setPhase('transition');
      }, 120000);
      return () => clearTimeout(t);
    }
  }, [phase, filled]);

  // Transition phase
  useEffect(() => {
    if (phase === 'transition') {
      const t = setTimeout(() => setPhase('question'), 7000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleSquareEnter = (index, e) => {
    if (filled[index] !== undefined) {
      // Already filled — show its moment
      const moment = MOMENTS[filled[index] % MOMENTS.length];
      const rect = e.currentTarget.getBoundingClientRect();
      setActiveMoment({
        text: moment,
        x: (rect.left + rect.width / 2) / window.innerWidth * 100,
        y: rect.top / window.innerHeight * 100,
      });
      return;
    }
    // Pick a moment for this square (deterministic by index)
    const momentIdx = (index * 7 + 3) % MOMENTS.length;
    setFilled((prev) => ({ ...prev, [index]: momentIdx }));
    const rect = e.currentTarget.getBoundingClientRect();
    setActiveMoment({
      text: MOMENTS[momentIdx],
      x: (rect.left + rect.width / 2) / window.innerWidth * 100,
      y: rect.top / window.innerHeight * 100,
    });
  };

  const handleSquareLeave = () => {
    // Keep moment visible briefly then fade
    setTimeout(() => setActiveMoment(null), 1500);
  };

  return (
    <div className="page-stage" style={{ background: '#080608', overflow: 'hidden' }}>
      {/* Subtle warmth that grows as more squares are filled */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, rgba(180,140,100,${Math.min(Object.keys(filled).length / 80, 0.3)}) 0%, transparent 70%)`,
          transition: 'background 1s',
        }}
      />

      {/* INTRO */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* GRID */}
      {phase === 'grid' && (
        <GridScene
          filled={filled}
          activeMoment={activeMoment}
          onSquareEnter={handleSquareEnter}
          onSquareLeave={handleSquareLeave}
        />
      )}

      {/* TRANSITION — between grid and question */}
      <AnimatePresence>
        {phase === 'transition' && <TransitionOverlay />}
      </AnimatePresence>

      {/* QUESTION */}
      <AnimatePresence>
        {phase === 'question' && <QuestionScene onComplete={() => setPhase('end')} />}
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
    { text: 'since we stopped talking,', delay: 0.5 },
    { text: 'there has not been a moment', delay: 2.4 },
    { text: 'I did not think of you.', delay: 4.4 },
    { text: 'this is what that looks like.', delay: 6.5, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(8,6,8,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${
              line.bold ? 'text-stone-50 text-2xl md:text-3xl pt-4' : 'text-stone-200 text-xl md:text-2xl'
            } leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(180,140,100,0.25), 0 0 36px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── GRID SCENE ──────────────────────────────────────────────────
function GridScene({ filled, activeMoment, onSquareEnter, onSquareLeave }) {
  const filledCount = Object.keys(filled).length;
  return (
    <>
      {/* Header */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-6">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 2, delay: 0.5 }}
          className="font-mono text-[10px] tracking-[0.4em] text-stone-300 uppercase text-center mb-2"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          a record of the days I thought of you
        </motion.p>
        {filledCount === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0.5, 0] }}
            transition={{ duration: 11, times: [0, 0.1, 0.85, 1], delay: 2 }}
            className="font-serif italic text-stone-400 text-sm text-center"
            style={{ textShadow: '0 0 8px rgba(0,0,0,0.95)' }}
          >
            move across the calendar.
            <br />
            <span className="text-xs">each square is a day.</span>
          </motion.p>
        )}
      </div>

      {/* Counter */}
      <div className="absolute bottom-8 right-8 z-30 pointer-events-none">
        <p
          className="font-mono text-[10px] tracking-[0.4em] text-stone-400 uppercase opacity-70"
          style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
        >
          {filledCount} days remembered
        </p>
      </div>

      {/* The grid */}
      <div className="absolute inset-0 z-20 flex items-center justify-center px-6 py-32">
        <div
          className="grid gap-1.5 md:gap-2"
          style={{
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
            width: 'min(720px, 90vw)',
            aspectRatio: `${COLS} / ${ROWS}`,
          }}
        >
          {Array.from({ length: TOTAL_SQUARES }).map((_, i) => (
            <Square
              key={i}
              index={i}
              isFilled={filled[i] !== undefined}
              onEnter={(e) => onSquareEnter(i, e)}
              onLeave={onSquareLeave}
            />
          ))}
        </div>
      </div>

      {/* Active moment text - floats near the active square */}
      <AnimatePresence>
        {activeMoment && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            key={activeMoment.text}
            className="absolute z-40 pointer-events-none px-4 py-2"
            style={{
              left: `${activeMoment.x}%`,
              top: `${activeMoment.y}%`,
              transform: 'translate(-50%, -120%)',
              maxWidth: 'min(380px, 80vw)',
            }}
          >
            <p
              className="font-serif italic text-stone-100 text-sm md:text-base text-center leading-relaxed"
              style={{
                textShadow: '0 0 12px rgba(0,0,0,0.95), 0 0 24px rgba(180,140,100,0.4)',
              }}
            >
              {activeMoment.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── A SINGLE SQUARE ─────────────────────────────────────────────
function Square({ index, isFilled, onEnter, onLeave }) {
  return (
    <motion.div
      onMouseEnter={onEnter}
      onTouchStart={onEnter}
      onMouseLeave={onLeave}
      animate={
        isFilled
          ? {
              backgroundColor: 'rgba(220,170,120,0.45)',
              borderColor: 'rgba(220,170,120,0.6)',
              boxShadow: '0 0 12px 2px rgba(220,170,120,0.4)',
            }
          : {
              backgroundColor: 'rgba(40,32,32,0.4)',
              borderColor: 'rgba(120,100,90,0.25)',
              boxShadow: '0 0 0 0 rgba(220,170,120,0)',
            }
      }
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={!isFilled ? { scale: 1.1, borderColor: 'rgba(220,170,120,0.8)' } : { scale: 1.05 }}
      className="cursor-pointer"
      style={{
        border: '1px solid',
        borderRadius: '2px',
      }}
    />
  );
}

// ── TRANSITION OVERLAY ──────────────────────────────────────────
function TransitionOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-50 flex items-center justify-center px-6"
      style={{ background: 'rgba(8,6,8,0.96)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        <motion.p
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-200 text-xl md:text-2xl leading-relaxed"
          style={{ textShadow: '0 0 18px rgba(180,140,100,0.25)' }}
        >
          every day. every single day.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 2, delay: 3, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-100 text-xl md:text-2xl leading-relaxed"
          style={{ textShadow: '0 0 18px rgba(180,140,100,0.3)' }}
        >
          and I will keep doing this.
        </motion.p>
      </div>
    </motion.div>
  );
}

// ── QUESTION SCENE — the central question, blinking cursor, silence ──
function QuestionScene({ onComplete }) {
  const [showCursor, setShowCursor] = useState(false);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShowCursor(true), 4500);
    const t2 = setTimeout(() => setShowButton(true), 12000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: '#040308' }}
    >
      <div className="text-center max-w-3xl">
        <motion.p
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 3, delay: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-stone-50 text-3xl md:text-5xl leading-relaxed"
          style={{
            textShadow: '0 0 32px rgba(180,140,100,0.5), 0 0 64px rgba(180,140,100,0.25)',
          }}
        >
          do I ever
          <br />
          cross your mind?
        </motion.p>

        {/* Blinking cursor below — the question is asked but cannot be answered */}
        <AnimatePresence>
          {showCursor && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              className="mt-12 flex justify-center"
            >
              <motion.div
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: '3px',
                  height: '36px',
                  background: 'rgba(220,200,180,0.8)',
                  boxShadow: '0 0 8px rgba(220,200,180,0.5)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            whileHover={{ opacity: 1 }}
            className="mt-32 font-mono text-[11px] tracking-[0.4em] text-stone-300 hover:text-stone-100 transition-colors pointer-events-auto"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── END SCREEN ──────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 7000);
    return () => clearTimeout(t);
  }, []);

  const lines = [
    { text: 'I am not asking you to answer.', delay: 1.2 },
    { text: 'I am only asking it once.', delay: 3.2 },
    { text: 'and then I will keep thinking of you anyway.', delay: 5.5, accent: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(8,6,8,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${
              line.accent ? 'text-stone-50 text-2xl md:text-3xl pt-4' : 'text-stone-200 text-xl md:text-2xl'
            } leading-relaxed`}
            style={{
              textShadow: line.accent
                ? '0 0 22px rgba(180,140,100,0.4), 0 0 44px rgba(180,140,100,0.15)'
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
