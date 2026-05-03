import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * ChapterOneMoreCup (Chapter 12) — "One More Cup of Coffee" by Grouplove
 *
 * The Last Quiet Moment Before She Leaves.
 * - Pure CSS scene: dim room, warm lamp, wooden table, two coffee cups.
 * - 8 hover hot spots reveal small lines from the release passage.
 * - After ~5 explored, dawn light brightens, her cup fades, she has left.
 * - Then the central release lines fade in over the empty table.
 * - End: continue.
 */

const HOTSPOTS = [
  {
    id: 'her-cup',
    label: 'her cup',
    line: 'you took yours with too much sugar. I always meant to tell you that.',
    x: 38, y: 56,
    radius: 8,
  },
  {
    id: 'my-cup',
    label: 'my cup',
    line: 'mine has gone cold three times now. I keep forgetting to drink it.',
    x: 62, y: 56,
    radius: 8,
  },
  {
    id: 'between',
    label: 'the space between',
    line: 'there is so much I want to say between these two cups.',
    x: 50, y: 60,
    radius: 6,
  },
  {
    id: 'her-chair',
    label: 'her chair',
    line: 'I rehearsed this conversation a hundred times. none of it sounded like you would say it.',
    x: 30, y: 78,
    radius: 9,
  },
  {
    id: 'my-chair',
    label: 'my chair',
    line: 'I tried to be the man you wanted. I rearranged myself. I learned things. I unlearned others.',
    x: 70, y: 78,
    radius: 9,
  },
  {
    id: 'window',
    label: 'the window',
    line: 'the light is coming. you will leave when the light comes.',
    x: 50, y: 22,
    radius: 14,
  },
  {
    id: 'lamp',
    label: 'the lamp',
    line: 'I left this on so the room would be warm when you sat down.',
    x: 78, y: 14,
    radius: 8,
  },
  {
    id: 'table-edge',
    label: 'the table edge',
    line: 'this is the last small thing. one more cup before the road.',
    x: 50, y: 88,
    radius: 8,
  },
];

export default function ChapterOneMoreCup({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> table -> dawn -> release -> end
  const [foundSpots, setFoundSpots] = useState(new Set());
  const [activeLine, setActiveLine] = useState(null); // { text, x, y, key }
  const [cursor, setCursor] = useState({ x: -1000, y: -1000, visible: false });
  const stageRef = useRef(null);
  const lineKeyRef = useRef(0);

  // Auto-advance from intro
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('table'), 8500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Track cursor and trigger hot spot detection
  useEffect(() => {
    if (phase !== 'table') return;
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

      // Check hot spots
      HOTSPOTS.forEach((spot) => {
        if (foundSpots.has(spot.id)) return;
        const dx = xPct - spot.x;
        const dy = yPct - spot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < spot.radius) {
          setFoundSpots((prev) => new Set(prev).add(spot.id));
          lineKeyRef.current += 1;
          setActiveLine({
            text: spot.line,
            x: spot.x,
            y: spot.y,
            key: lineKeyRef.current,
          });
          // Auto-clear after 6.5s
          const k = lineKeyRef.current;
          setTimeout(() => {
            setActiveLine((cur) => (cur && cur.key === k ? null : cur));
          }, 6500);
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
  }, [phase, foundSpots]);

  // After 5 hot spots found, advance to dawn (her cup fades)
  useEffect(() => {
    if (phase === 'table' && foundSpots.size >= 5) {
      const t = setTimeout(() => setPhase('dawn'), 4000);
      return () => clearTimeout(t);
    }
  }, [foundSpots.size, phase]);

  // Dawn phase: her cup fades, then advance to release
  useEffect(() => {
    if (phase === 'dawn') {
      const t = setTimeout(() => setPhase('release'), 9000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Release phase advances to end
  useEffect(() => {
    if (phase === 'release') {
      const t = setTimeout(() => setPhase('end'), 28000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Maximum table-phase duration safety net
  useEffect(() => {
    if (phase === 'table') {
      const t = setTimeout(() => {
        if (foundSpots.size < 5) setPhase('dawn');
      }, 90000);
      return () => clearTimeout(t);
    }
  }, [phase, foundSpots]);

  const isDawnOrLater = phase === 'dawn' || phase === 'release';

  return (
    <div className="page-stage" style={{ background: '#0a0806', overflow: 'hidden' }}>
      {/* Window with sky behind — gets brighter as dawn comes */}
      <Window phase={phase} />

      {/* Lamp glow from upper-right */}
      <LampGlow phase={phase} />

      {/* Wooden table */}
      <Table />

      {/* Two chairs (suggested by silhouette) */}
      <Chairs />

      {/* Two cups */}
      <CoffeeCup
        type="her"
        x={38}
        y={62}
        visible={!isDawnOrLater}
      />
      <CoffeeCup
        type="mine"
        x={62}
        y={62}
        visible={true}
      />

      {/* Cursor warm trail */}
      {phase === 'table' && cursor.visible && <CursorGlow cursor={cursor} />}

      {/* INTRO */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* Table phase UI */}
      {phase === 'table' && (
        <TableUI foundCount={foundSpots.size} />
      )}

      {/* Hot spot proximity hints */}
      {phase === 'table' &&
        HOTSPOTS.filter((s) => !foundSpots.has(s.id)).map((spot) => (
          <HotSpotHint key={spot.id} spot={spot} cursor={cursor} />
        ))}

      {/* Active line */}
      <AnimatePresence>
        {activeLine && phase === 'table' && (
          <ActiveLineDisplay key={activeLine.key} activeLine={activeLine} />
        )}
      </AnimatePresence>

      {/* Dawn phase: lines that fade in as her cup vanishes */}
      <AnimatePresence>
        {phase === 'dawn' && <DawnText />}
      </AnimatePresence>

      {/* Release phase: the long emotional release */}
      <AnimatePresence>
        {phase === 'release' && <ReleaseText />}
      </AnimatePresence>

      {/* End */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ── WINDOW ────────────────────────────────────────────────────
function Window({ phase }) {
  const isDawnOrLater = phase === 'dawn' || phase === 'release' || phase === 'end';
  return (
    <motion.div
      animate={{
        background: isDawnOrLater
          ? 'linear-gradient(180deg, rgba(255,200,140,0.45) 0%, rgba(220,170,120,0.3) 50%, rgba(140,100,80,0.15) 100%)'
          : 'linear-gradient(180deg, rgba(80,100,140,0.3) 0%, rgba(60,80,120,0.2) 50%, rgba(40,50,70,0.1) 100%)',
      }}
      transition={{ duration: 6, ease: 'easeInOut' }}
      className="absolute"
      style={{
        left: '32%',
        top: '8%',
        width: '36%',
        height: '28%',
        boxShadow: '0 0 60px 20px rgba(80,100,140,0.15)',
      }}
    >
      {/* Window cross-bars */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%', top: 0, width: '2px', height: '100%',
          background: 'rgba(40,30,20,0.6)',
          transform: 'translateX(-50%)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          left: 0, top: '50%', width: '100%', height: '2px',
          background: 'rgba(40,30,20,0.6)',
          transform: 'translateY(-50%)',
        }}
      />
      {/* Frame */}
      <div
        className="absolute pointer-events-none inset-0"
        style={{
          border: '4px solid rgba(40,30,20,0.7)',
          boxSizing: 'border-box',
        }}
      />
    </motion.div>
  );
}

// ── LAMP GLOW (warm light from upper-right) ───────────────────
function LampGlow({ phase }) {
  const dim = phase === 'dawn' || phase === 'release' || phase === 'end';
  return (
    <motion.div
      animate={{ opacity: dim ? 0.4 : 1 }}
      transition={{ duration: 6 }}
      className="absolute pointer-events-none"
      style={{
        right: '8%',
        top: '4%',
        width: '40vmax',
        height: '40vmax',
        background:
          'radial-gradient(ellipse at center, rgba(255,180,100,0.25) 0%, rgba(255,160,80,0.12) 30%, rgba(255,160,80,0.04) 60%, transparent 90%)',
        filter: 'blur(20px)',
      }}
    />
  );
}

// ── TABLE (wooden) ────────────────────────────────────────────
function Table() {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: '15%',
        right: '15%',
        bottom: '8%',
        height: '30vh',
        background:
          'linear-gradient(180deg, #5a3a22 0%, #4a3018 30%, #3a2410 70%, #2a1808 100%)',
        boxShadow:
          'inset 0 8px 16px rgba(255,200,140,0.15), inset 0 -8px 24px rgba(0,0,0,0.5), 0 -10px 40px rgba(0,0,0,0.6)',
      }}
    >
      {/* Wood grain lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="absolute pointer-events-none"
          style={{
            left: 0, right: 0,
            top: `${(i * 13 + 5) % 100}%`,
            height: '1px',
            background: 'rgba(40,20,10,0.3)',
          }}
        />
      ))}
      {/* Edge highlight */}
      <div
        className="absolute"
        style={{
          left: 0, right: 0, top: 0, height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,200,140,0.4) 50%, transparent 100%)',
        }}
      />
    </div>
  );
}

// ── CHAIRS (suggested by dim silhouettes behind the table) ────
function Chairs() {
  return (
    <>
      {/* Her chair (left) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '23%',
          bottom: '6%',
          width: '14%',
          height: '40vh',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(40,28,18,0.4) 30%, rgba(30,20,14,0.6) 100%)',
          borderRadius: '8px 8px 0 0',
          filter: 'blur(2px)',
        }}
      />
      {/* My chair (right) */}
      <div
        className="absolute pointer-events-none"
        style={{
          right: '23%',
          bottom: '6%',
          width: '14%',
          height: '40vh',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(40,28,18,0.4) 30%, rgba(30,20,14,0.6) 100%)',
          borderRadius: '8px 8px 0 0',
          filter: 'blur(2px)',
        }}
      />
    </>
  );
}

// ── COFFEE CUP ─────────────────────────────────────────────────
function CoffeeCup({ type, x, y, visible }) {
  const isHer = type === 'her';
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{
            opacity: 0,
            y: -8,
            transition: { duration: 5, ease: [0.22, 1, 0.36, 1] },
          }}
          transition={{ duration: 2, delay: 0.5 }}
          className="absolute pointer-events-none"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            transform: 'translate(-50%, -50%)',
            width: '70px',
            height: '90px',
          }}
        >
          {/* Steam */}
          <Steam />

          {/* Saucer */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '70%',
              transform: 'translate(-50%, -50%)',
              width: '76px',
              height: '14px',
              background: isHer
                ? 'radial-gradient(ellipse, #f0c8d0 0%, #c89098 80%)'
                : 'radial-gradient(ellipse, #4a3a30 0%, #2a1f18 80%)',
              borderRadius: '50%',
              boxShadow: '0 4px 8px rgba(0,0,0,0.5)',
            }}
          />

          {/* Cup body */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: '50px',
              height: '52px',
              background: isHer
                ? 'linear-gradient(180deg, #f8d4dc 0%, #e8b0bc 50%, #d09098 100%)'
                : 'linear-gradient(180deg, #4a3a30 0%, #3a2a20 50%, #2a1810 100%)',
              borderRadius: '6px 6px 24px 24px / 4px 4px 14px 14px',
              boxShadow: 'inset -8px 0 12px rgba(0,0,0,0.3), inset 4px 0 6px rgba(255,255,255,0.1), 0 4px 8px rgba(0,0,0,0.5)',
            }}
          />

          {/* Coffee surface inside cup */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '40%',
              transform: 'translate(-50%, -50%)',
              width: '38px',
              height: '8px',
              background: 'radial-gradient(ellipse, #4a2810 0%, #2a1408 100%)',
              borderRadius: '50%',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.6)',
            }}
          />

          {/* Handle */}
          <div
            className="absolute"
            style={{
              right: '5px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '14px',
              height: '22px',
              border: isHer ? '4px solid #d09098' : '4px solid #3a2a20',
              borderLeft: 'none',
              borderRadius: '0 50% 50% 0',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── STEAM ──────────────────────────────────────────────────────
function Steam() {
  return (
    <div className="absolute pointer-events-none" style={{ left: '50%', top: '0%', transform: 'translateX(-50%)' }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -30, -50, -70],
            x: [0, i % 2 === 0 ? 6 : -6, i % 2 === 0 ? -4 : 4, i % 2 === 0 ? 8 : -8],
            opacity: [0, 0.6, 0.3, 0],
            scale: [0.5, 1, 1.4, 1.8],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            delay: i * 1.2,
            ease: 'easeOut',
          }}
          className="absolute rounded-full"
          style={{
            left: `${(i - 1) * 6}px`,
            top: 0,
            width: '8px',
            height: '8px',
            background: 'radial-gradient(circle, rgba(255,240,220,0.5) 0%, transparent 80%)',
            filter: 'blur(3px)',
          }}
        />
      ))}
    </div>
  );
}

// ── CURSOR GLOW ────────────────────────────────────────────────
function CursorGlow({ cursor }) {
  return (
    <div
      className="fixed pointer-events-none z-[60]"
      style={{
        left: `${cursor.x}%`,
        top: `${cursor.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div
        className="rounded-full"
        style={{
          width: '60px',
          height: '60px',
          background: 'radial-gradient(circle, rgba(255,200,140,0.25) 0%, rgba(255,180,100,0.08) 50%, transparent 80%)',
          filter: 'blur(6px)',
        }}
      />
    </div>
  );
}

// ── HOT SPOT HINT — faint glow over unfound spots ─────────────
function HotSpotHint({ spot, cursor }) {
  let proximity = 0;
  if (cursor.visible) {
    const dx = cursor.x - spot.x;
    const dy = cursor.y - spot.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    proximity = Math.max(0, 1 - dist / (spot.radius * 2.5));
  }
  return (
    <div
      className="absolute pointer-events-none z-[8]"
      style={{
        left: `${spot.x}%`,
        top: `${spot.y}%`,
        transform: 'translate(-50%, -50%)',
        opacity: 0.15 + proximity * 0.5,
        transition: 'opacity 0.2s',
      }}
    >
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="rounded-full"
        style={{
          width: '8px',
          height: '8px',
          background: 'radial-gradient(circle, rgba(255,200,140,0.8) 0%, rgba(255,180,100,0.3) 60%, transparent 100%)',
          boxShadow: '0 0 12px 4px rgba(255,180,100,0.4)',
        }}
      />
    </div>
  );
}

// ── ACTIVE LINE DISPLAY ────────────────────────────────────────
function ActiveLineDisplay({ activeLine }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      className="absolute z-40 pointer-events-none px-4"
      style={{
        left: `${activeLine.x}%`,
        top: `${activeLine.y}%`,
        transform: 'translate(-50%, calc(-100% - 32px))',
        maxWidth: 'min(420px, 80vw)',
      }}
    >
      <p
        className="font-serif italic text-stone-50 text-base md:text-lg text-center leading-relaxed"
        style={{
          textShadow: '0 0 14px rgba(0,0,0,0.95), 0 0 28px rgba(255,200,140,0.4)',
        }}
      >
        {activeLine.text}
      </p>
    </motion.div>
  );
}

// ── INTRO ──────────────────────────────────────────────────────
function IntroOverlay() {
  const lines = [
    { text: 'I knew one day you would be gone.', delay: 0.5 },
    { text: 'I just kept hoping you would be gone later.', delay: 2.6 },
    { text: 'this is the last cup we will share.', delay: 4.7 },
    { text: 'one more, before the road.', delay: 6.7, bold: true },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(10,8,6,0.97)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.6, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${line.bold ? 'text-stone-50 text-2xl md:text-3xl pt-4' : 'text-stone-200 text-xl md:text-2xl'} leading-relaxed`}
            style={{ textShadow: '0 0 18px rgba(255,200,140,0.25), 0 0 36px rgba(0,0,0,0.95)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── TABLE UI — counter + hint ──────────────────────────────────
function TableUI({ foundCount }) {
  return (
    <>
      {foundCount === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.55, 0.55, 0] }}
          transition={{ duration: 11, times: [0, 0.1, 0.85, 1], delay: 1 }}
          className="absolute top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-6"
        >
          <p
            className="font-serif italic text-stone-300 text-base text-center"
            style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
          >
            move your cursor across the table.
            <br />
            <span className="text-stone-400 text-sm">there is so much I want to say to you.</span>
          </p>
        </motion.div>
      )}
    </>
  );
}

// ── DAWN TEXT — when she vanishes ──────────────────────────────
function DawnText() {
  const lines = [
    { text: 'you finished yours.', delay: 1.5 },
    { text: 'you stood up.', delay: 3.5 },
    { text: 'you went.', delay: 5.5 },
  ];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6 pointer-events-none"
    >
      <div className="text-center max-w-2xl">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.8, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-50 text-2xl md:text-3xl leading-relaxed"
            style={{ textShadow: '0 0 22px rgba(0,0,0,0.95), 0 0 44px rgba(255,200,140,0.35)' }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── RELEASE TEXT — the long emotional release ─────────────────
function ReleaseText() {
  const lines = [
    { text: 'I am still sitting here.', delay: 1 },
    { text: 'one more cup. for the road I am not taking.', delay: 3, accent: true },
    { text: 'you have big dreams. they are bigger than I can carry.', delay: 6.5 },
    { text: 'if I stayed in your life, I would slow you down.', delay: 9.5 },
    { text: 'there are things in you I would not be at peace with. and I knew that from the start.', delay: 13 },
    { text: 'you will always be my dream girl.', delay: 17, accent: true },
    { text: 'you are Seraphae to me. and you always will be.', delay: 20, accent: true },
    { text: 'go and have your big life.', delay: 23.5 },
    { text: 'I will sit here, and I will watch you go.', delay: 26, accent: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6 pointer-events-none"
      style={{ background: 'rgba(10,8,6,0.55)' }}
    >
      <div className="text-center max-w-2xl space-y-4">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2.2, delay: line.delay, ease: [0.22, 1, 0.36, 1] }}
            className={`font-serif italic ${
              line.accent ? 'text-stone-50 text-xl md:text-2xl' : 'text-stone-200 text-lg md:text-xl'
            } leading-relaxed`}
            style={{
              textShadow: line.accent
                ? '0 0 22px rgba(255,200,140,0.4), 0 0 44px rgba(0,0,0,0.95)'
                : '0 0 16px rgba(0,0,0,0.95)',
            }}
          >
            {line.text}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ── END SCREEN ─────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ background: '#0a0806' }}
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
