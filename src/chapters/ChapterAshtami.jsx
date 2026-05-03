import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import durgaImage from '../assets/durga.jpg';
import pandal1 from '../assets/pandal-1.jpg';
import pandal2 from '../assets/pandal-2.jpg';
import pandal3 from '../assets/pandal-3.jpg';
import pandal4 from '../assets/pandal-4.jpg';
import pandal5 from '../assets/pandal-5.jpg';
import pandal6 from '../assets/pandal-6.jpg';

const PANDAL_PHOTOS = [pandal1, pandal2, pandal3, pandal4, pandal5, pandal6];

/**
 * ChapterAshtami (Chapter 5) — "Deva Shree Ganesha"
 *
 * Two-part structure:
 *   PART 1: PANDAL WALK
 *     - Horizontal scroll through a dark Kolkata-feeling lane at night
 *     - 6 stylized pandal entrances with golden interior glows and silhouette idols
 *     - Cursor X-position (or arrow keys) drives camera position
 *     - When camera lingers in front of a pandal, that pandal's memory line fades in
 *     - String lights overhead, distant dhak drum visual cues, particle haze
 *
 *   PART 2: THE IDOL THAT SEES YOU
 *     - Real photo of Maa Durga fills the frame
 *     - Idol's eyes follow the cursor (parallax overlay)
 *     - Final lines fade in
 */

const PANDAL_LINES = [
  'I would have walked this lane with you on Ashtami.',
  'you would have asked me who Mahishasur was. I would have told you the long version.',
  'we would have stood for the Sandhi Puja. the conch would have stopped time.',
  'I am not religious. but I would have folded my hands during pushpanjali. for the way you would have folded yours.',
  'the dhak would have started just as we arrived. it always does.',
  'I would have said cholo bari jai. you would have said aar ekta pandal dekhi.',
];

// 6 pandals positioned across the walking corridor (each at a different X percentage of total scene width)
const PANDAL_POSITIONS = [
  { id: 0, x: 18, color: '#ff7a3a', accentColor: '#ffd49a' },   // orange
  { id: 1, x: 32, color: '#d8285a', accentColor: '#ffb0c0' },   // pink-red
  { id: 2, x: 47, color: '#9a3a8a', accentColor: '#e8a0d8' },   // purple
  { id: 3, x: 60, color: '#3a7858', accentColor: '#a8e8c0' },   // green
  { id: 4, x: 74, color: '#d8a020', accentColor: '#ffe8a0' },   // yellow-gold
  { id: 5, x: 88, color: '#c84020', accentColor: '#ffa890' },   // deep red
];

const SCENE_WIDTH = 5000; // total walking scene width in px (camera scrolls through this)

export default function ChapterAshtami({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> walk -> arriving -> idol -> end
  const [cameraX, setCameraX] = useState(0); // 0 to (SCENE_WIDTH - viewport)
  const [activePandal, setActivePandal] = useState(null);
  const [visitedPandals, setVisitedPandals] = useState(new Set());
  const [pointerNorm, setPointerNorm] = useState({ x: 0.5, y: 0.5 });
  const stageRef = useRef(null);
  const lingerTimerRef = useRef(null);

  // Mouse tracking - x for walking, both for idol gaze
  useEffect(() => {
    const handler = (e) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setPointerNorm({
        x: e.clientX / w,
        y: e.clientY / h,
      });
    };
    window.addEventListener('mousemove', handler);
    window.addEventListener('touchmove', (e) => {
      if (e.touches[0]) handler({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
    });
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  // Phase progression: after intro, start walking
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('walk'), 6000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Walking: cursor X position drives camera (smoothly)
  useEffect(() => {
    if (phase !== 'walk') return;
    let raf;
    const tick = () => {
      const targetX = pointerNorm.x * (SCENE_WIDTH - window.innerWidth);
      setCameraX((prev) => prev + (targetX - prev) * 0.04); // smooth follow
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, pointerNorm.x]);

  // Detect which pandal she's lingering near
  useEffect(() => {
    if (phase !== 'walk') return;
    const cameraCenterX = cameraX + window.innerWidth / 2;
    const nearestPandal = PANDAL_POSITIONS.reduce((nearest, p) => {
      const pandalX = (p.x / 100) * SCENE_WIDTH;
      const dist = Math.abs(cameraCenterX - pandalX);
      return !nearest || dist < nearest.dist ? { p, dist } : nearest;
    }, null);

    if (nearestPandal && nearestPandal.dist < 280) {
      // She's lingering at this pandal
      if (activePandal !== nearestPandal.p.id) {
        setActivePandal(nearestPandal.p.id);
      }
    } else {
      if (activePandal !== null) setActivePandal(null);
    }
  }, [cameraX, phase, activePandal]);

  // When activePandal changes, mark it as visited after a brief delay (linger time)
  useEffect(() => {
    if (lingerTimerRef.current) clearTimeout(lingerTimerRef.current);
    if (activePandal !== null && phase === 'walk') {
      lingerTimerRef.current = setTimeout(() => {
        setVisitedPandals((prev) => new Set(prev).add(activePandal));
      }, 1500);
    }
    return () => { if (lingerTimerRef.current) clearTimeout(lingerTimerRef.current); };
  }, [activePandal, phase]);

  // Once all pandals visited, advance after a short delay
  useEffect(() => {
    if (visitedPandals.size === PANDAL_POSITIONS.length && phase === 'walk') {
      const t = setTimeout(() => setPhase('arriving'), 4000);
      return () => clearTimeout(t);
    }
  }, [visitedPandals.size, phase]);

  // After 'arriving' phase, transition to idol phase
  useEffect(() => {
    if (phase === 'arriving') {
      const t = setTimeout(() => setPhase('idol'), 5000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // After idol shown for a while, end phase
  useEffect(() => {
    if (phase === 'idol') {
      const t = setTimeout(() => setPhase('end'), 18000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return (
    <div ref={stageRef} className="page-stage" style={{ background: '#080406', overflow: 'hidden' }}>
      {/* Walking scene - shown during intro, walk, arriving */}
      {(phase === 'intro' || phase === 'walk' || phase === 'arriving') && (
        <WalkingScene
          cameraX={cameraX}
          activePandal={activePandal}
          visitedPandals={visitedPandals}
          phase={phase}
        />
      )}

      {/* Intro overlay */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6"
            style={{ background: 'rgba(8,4,6,0.85)' }}
          >
            <motion.p
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 3, delay: 0.5 }}
              className="font-serif italic text-stone-100 text-xl md:text-2xl text-center max-w-2xl leading-relaxed mb-8"
              style={{ textShadow: '0 0 20px rgba(255,180,80,0.3)' }}
            >
              if I had asked you to come —
              <br />
              Ashtami, anywhere in Kolkata —
              <br />
              would you have come?
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 2, delay: 3.5 }}
              className="font-serif italic text-amber-200 text-base md:text-lg text-center"
              style={{ textShadow: '0 0 16px rgba(255,180,80,0.4)' }}
            >
              walk with me anyway.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Walk hint */}
      <AnimatePresence>
        {phase === 'walk' && visitedPandals.size === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0.55, 0] }}
            transition={{ duration: 10, times: [0, 0.1, 0.85, 1] }}
            className="absolute top-12 inset-x-0 z-40 flex justify-center pointer-events-none"
          >
            <p
              className="font-serif italic text-stone-200 text-sm md:text-base text-center px-6"
              style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
            >
              move your cursor across the screen to walk down the lane
              <br />
              <span className="text-stone-400 text-xs">stop at each pandal to remember</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active pandal memory text */}
      <AnimatePresence mode="wait">
        {activePandal !== null && phase === 'walk' && (
          <motion.div
            key={activePandal}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-32 z-30 flex justify-center pointer-events-none px-6"
          >
            <p
              className="font-serif italic text-stone-100 text-lg md:text-2xl text-center max-w-2xl leading-relaxed"
              style={{ textShadow: '0 0 18px rgba(0,0,0,0.95), 0 0 36px rgba(255,180,80,0.25)' }}
            >
              {PANDAL_LINES[activePandal]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Counter */}
      {phase === 'walk' && visitedPandals.size > 0 && visitedPandals.size < PANDAL_POSITIONS.length && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1 }}
          className="absolute top-12 right-12 z-30 pointer-events-none"
        >
          <p className="font-mono text-[10px] tracking-[0.4em] text-amber-200 uppercase">
            {visitedPandals.size} / {PANDAL_POSITIONS.length} pandals
          </p>
        </motion.div>
      )}

      {/* Arriving message - between walk and idol */}
      <AnimatePresence>
        {phase === 'arriving' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 z-40 flex items-center justify-center px-6"
            style={{ background: 'rgba(8,4,6,0.7)', backdropFilter: 'blur(6px)' }}
          >
            <motion.p
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 3, delay: 0.5 }}
              className="font-serif italic text-amber-100 text-xl md:text-2xl text-center max-w-2xl"
              style={{ textShadow: '0 0 20px rgba(255,180,80,0.4)' }}
            >
              and at the end of the lane —
              <br />
              the one we would have walked to last.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* IDOL PHASE */}
      {(phase === 'idol' || phase === 'end') && (
        <IdolReveal pointerNorm={pointerNorm} phase={phase} />
      )}

      {/* END SCREEN */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ─── WALKING SCENE ──────────────────────────────────────────────────
function WalkingScene({ cameraX, activePandal, visitedPandals, phase }) {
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

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* The whole scene shifts based on cameraX */}
      <div
        className="absolute top-0 left-0 h-full"
        style={{
          width: `${SCENE_WIDTH}px`,
          transform: `translateX(${-cameraX}px)`,
          willChange: 'transform',
        }}
      >
        {/* Sky gradient (deep night) */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, #060206 0%, #1a0a14 30%, #2a1818 60%, #1a0d0a 100%)',
          }}
        />

        {/* Far buildings - silhouettes (parallax: moves slower) */}
        <FarBuildings />

        {/* String lights overhead - the iconic puja serial lights */}
        <StringLights time={time} />

        {/* Ground / street */}
        <div
          className="absolute bottom-0 left-0"
          style={{
            width: `${SCENE_WIDTH}px`,
            height: '30%',
            background: 'linear-gradient(180deg, transparent 0%, #1a0a08 30%, #2a1810 80%, #3a2418 100%)',
          }}
        />

        {/* Wet street reflections */}
        <div
          className="absolute"
          style={{
            bottom: 0, left: 0,
            width: `${SCENE_WIDTH}px`,
            height: '15%',
            background: 'linear-gradient(180deg, transparent 0%, rgba(40,20,10,0.5) 100%)',
          }}
        />

        {/* The 6 pandals */}
        {PANDAL_POSITIONS.map((p) => (
          <Pandal
            key={p.id}
            pandal={p}
            isActive={activePandal === p.id}
            isVisited={visitedPandals.has(p.id)}
            time={time}
          />
        ))}

        {/* Distant crowd silhouettes scattered along the lane */}
        <CrowdSilhouettes />
      </div>

      {/* Atmospheric haze / particles (in screen space, not scrolling) */}
      <AtmosphereParticles time={time} />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-30"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)',
        }}
      />
    </div>
  );
}

// ─── PANDAL COMPONENT ───────────────────────────────────────────────
function Pandal({ pandal, isActive, isVisited, time }) {
  const x = (pandal.x / 100) * SCENE_WIDTH;
  const breath = Math.sin(time * 1.5 + pandal.id) * 0.04;
  const intensity = isActive ? 1.4 : isVisited ? 1.1 : 1.0;
  const photoUrl = PANDAL_PHOTOS[pandal.id];

  return (
    <div
      className="absolute"
      style={{
        left: `${x - 200}px`,
        top: '20%',
        width: '400px',
        height: '60%',
      }}
    >
      {/* Outer glow */}
      <div
        className="absolute"
        style={{
          inset: '-40px',
          background: `radial-gradient(ellipse, ${pandal.color}66 0%, ${pandal.color}22 30%, transparent 70%)`,
          filter: 'blur(24px)',
          opacity: (0.6 + breath) * intensity,
        }}
      />

      {/* The pandal architecture (SVG ornate frame around the real photo) */}
      <svg
        viewBox="0 0 400 480"
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <defs>
          {/* Clip path defining the arched window through which the photo is visible */}
          <clipPath id={`arch-clip-${pandal.id}`}>
            <path
              d="M 100 460
                 L 100 240
                 Q 100 150 200 130
                 Q 300 150 300 240
                 L 300 460 Z"
            />
          </clipPath>

          <radialGradient id={`pandal-frame-${pandal.id}`} cx="0.5" cy="0.4" r="0.6">
            <stop offset="0%" stopColor={pandal.accentColor} stopOpacity={0.9} />
            <stop offset="100%" stopColor={pandal.color} stopOpacity={1} />
          </radialGradient>
        </defs>

        {/* Outer pandal silhouette (the dark structure around the arch) */}
        <path
          d="M 30 470
             L 30 200
             Q 30 130 80 90
             L 90 70
             Q 100 40 140 30
             L 260 30
             Q 300 40 310 70
             L 320 90
             Q 370 130 370 200
             L 370 470 Z"
          fill="#0e0606"
          stroke={pandal.color}
          strokeWidth="2"
          opacity={0.92}
        />

        {/* Decorative onion-dome top */}
        <path
          d="M 140 30 Q 175 -25 200 -30 Q 225 -25 260 30 Z"
          fill={`url(#pandal-frame-${pandal.id})`}
          opacity={intensity}
        />
        <circle cx="200" cy="-35" r="7" fill={pandal.accentColor} opacity={intensity} />

        {/* Dome decoration ridges */}
        <path
          d="M 158 10 Q 175 -15 200 -22 Q 225 -15 242 10"
          fill="none"
          stroke={pandal.accentColor}
          strokeWidth="1.5"
          opacity={0.8 * intensity}
        />

        {/* Side decorative ornaments */}
        <path
          d="M 30 200 L 12 180 L 22 158 L 32 178 Z"
          fill={pandal.accentColor}
          opacity={0.8 * intensity}
        />
        <path
          d="M 370 200 L 388 180 L 378 158 L 368 178 Z"
          fill={pandal.accentColor}
          opacity={0.8 * intensity}
        />

        {/* Side pillars */}
        <rect x="60" y="100" width="14" height="370" fill="#1a0a06" stroke={pandal.color} strokeWidth="0.5" />
        <rect x="326" y="100" width="14" height="370" fill="#1a0a06" stroke={pandal.color} strokeWidth="0.5" />

        {/* Pillar capital ornaments */}
        <rect x="55" y="98" width="24" height="8" fill={pandal.color} opacity={intensity} />
        <rect x="321" y="98" width="24" height="8" fill={pandal.color} opacity={intensity} />

        {/* THE REAL PHOTO inside the arch */}
        <image
          href={photoUrl}
          x="100"
          y="130"
          width="200"
          height="330"
          clipPath={`url(#arch-clip-${pandal.id})`}
          preserveAspectRatio="xMidYMid slice"
          opacity={0.5 + intensity * 0.4}
        />

        {/* Arched archway border (drawn over the photo edge) */}
        <path
          d="M 100 460
             L 100 240
             Q 100 150 200 130
             Q 300 150 300 240
             L 300 460"
          fill="none"
          stroke={pandal.accentColor}
          strokeWidth="3"
          opacity={0.9 * intensity}
        />

        {/* Inner warm glow around the photo */}
        <path
          d="M 100 460
             L 100 240
             Q 100 150 200 130
             Q 300 150 300 240
             L 300 460 Z"
          fill="none"
          stroke={pandal.accentColor}
          strokeWidth="8"
          opacity={0.3 * intensity}
          style={{ filter: 'blur(4px)' }}
        />

        {/* Floor — red carpet hint */}
        <rect x="100" y="455" width="200" height="15" fill="#5a1010" opacity={0.7} />

        {/* Tiny decorative pradip / lamps at the floor edge */}
        {[120, 200, 280].map((lx, i) => (
          <g key={i}>
            <circle cx={lx} cy={460} r={2.5} fill="#ffcc70" opacity={(0.6 + Math.sin(time * 4 + i + pandal.id) * 0.3) * intensity}>
              <animate attributeName="r" values="2;3;2" dur="1.2s" repeatCount="indefinite" />
            </circle>
          </g>
        ))}

        {/* Pandal name plaque at top */}
        <rect x="140" y="20" width="120" height="18" fill="#0a0606" stroke={pandal.accentColor} strokeWidth="0.5" />
        <text x="200" y="34" textAnchor="middle" fill={pandal.accentColor}
              fontSize="11" fontFamily="serif" fontStyle="italic" opacity={0.9}>
          — pandal {pandal.id + 1} —
        </text>

        {/* Decorative top arch detail */}
        <path
          d="M 80 95 Q 200 70 320 95"
          fill="none"
          stroke={pandal.accentColor}
          strokeWidth="1.5"
          opacity={0.6 * intensity}
        />

        {/* Garland / torana detail at the top of the arch */}
        <path
          d="M 100 130
             Q 130 110 140 115
             Q 170 110 180 118
             Q 200 105 220 118
             Q 230 110 260 115
             Q 270 110 300 130"
          fill="none"
          stroke={pandal.accentColor}
          strokeWidth="1.5"
          opacity={0.7 * intensity}
        />
        {/* Hanging marigold dots along the torana */}
        {[120, 145, 175, 200, 225, 255, 280].map((mx, i) => (
          <circle
            key={i}
            cx={mx}
            cy={125 + ((i % 2) * 4)}
            r="3"
            fill="#ff7030"
            opacity={0.8 * intensity}
          />
        ))}
      </svg>

      {/* Floor reflection of the glow */}
      <div
        className="absolute"
        style={{
          left: '50%',
          bottom: '-50px',
          width: '85%',
          height: '50px',
          transform: 'translateX(-50%)',
          background: `radial-gradient(ellipse, ${pandal.color}55 0%, transparent 70%)`,
          filter: 'blur(14px)',
          opacity: (0.6 + breath) * intensity,
        }}
      />
    </div>
  );
}

// ─── FAR BUILDINGS ──────────────────────────────────────────────────
function FarBuildings() {
  // Generate building silhouettes deterministically
  const buildings = [];
  let x = 0;
  let i = 0;
  while (x < SCENE_WIDTH) {
    const w = 80 + ((i * 37) % 120);
    const h = 100 + ((i * 53) % 150);
    buildings.push({ x, w, h, hasLight: i % 3 === 0 });
    x += w + 8;
    i++;
  }
  return (
    <div className="absolute" style={{ bottom: '32%', left: 0, width: `${SCENE_WIDTH}px`, height: '300px' }}>
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} 300`}
        width="100%"
        height="100%"
        preserveAspectRatio="none"
      >
        {buildings.map((b, idx) => (
          <g key={idx}>
            <rect
              x={b.x}
              y={300 - b.h}
              width={b.w}
              height={b.h}
              fill="#0a0608"
              opacity="0.85"
            />
            {b.hasLight && (
              <rect
                x={b.x + b.w / 2 - 4}
                y={300 - b.h + 30}
                width="8"
                height="12"
                fill="#ffaa50"
                opacity="0.4"
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── STRING LIGHTS ──────────────────────────────────────────────────
function StringLights({ time }) {
  // Multiple draping lines of colored bulbs across the lane
  const colors = ['#ffaa30', '#ff5050', '#50aaff', '#50ff80', '#ff50d0', '#fff080'];
  const strings = [
    { y: 80, droop: 15 },
    { y: 110, droop: 22 },
    { y: 60, droop: 12 },
  ];
  return (
    <svg
      width={SCENE_WIDTH}
      height="200"
      style={{ position: 'absolute', top: 20, left: 0 }}
      preserveAspectRatio="none"
    >
      {strings.map((s, sIdx) => {
        const path = [];
        const segments = 60;
        for (let i = 0; i <= segments; i++) {
          const xt = (i / segments) * SCENE_WIDTH;
          const yt = s.y + Math.sin((i / segments) * Math.PI * 18) * s.droop;
          path.push(`${i === 0 ? 'M' : 'L'} ${xt} ${yt}`);
        }
        return (
          <g key={sIdx}>
            <path d={path.join(' ')} stroke="#3a2818" strokeWidth="1" fill="none" opacity="0.6" />
            {/* Bulbs along the string */}
            {Array.from({ length: 100 }).map((_, i) => {
              const xt = (i / 100) * SCENE_WIDTH;
              const yt = s.y + Math.sin((i / 100) * Math.PI * 18) * s.droop;
              const color = colors[(i + sIdx) % colors.length];
              const flicker = 0.7 + Math.sin(time * 3 + i + sIdx) * 0.25;
              return (
                <g key={i}>
                  <circle cx={xt} cy={yt + 4} r="3" fill={color} opacity={flicker} />
                  <circle cx={xt} cy={yt + 4} r="6" fill={color} opacity={flicker * 0.3}
                          style={{ filter: 'blur(2px)' }} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

// ─── CROWD SILHOUETTES ──────────────────────────────────────────────
function CrowdSilhouettes() {
  // Small silhouettes of people scattered along the lane in front of pandals
  const people = [];
  for (let i = 0; i < 80; i++) {
    const x = (i * 67) % SCENE_WIDTH + ((i * 13) % 50);
    const scale = 0.7 + ((i * 7) % 4) * 0.15;
    const heightOffset = (i * 11) % 20;
    people.push({ x, scale, heightOffset, id: i });
  }
  return (
    <svg
      width={SCENE_WIDTH}
      height="200"
      style={{ position: 'absolute', bottom: '22%', left: 0 }}
      preserveAspectRatio="none"
    >
      {people.map((p) => (
        <g key={p.id} transform={`translate(${p.x}, ${100 + p.heightOffset}) scale(${p.scale})`}>
          {/* Body */}
          <ellipse cx="0" cy="50" rx="8" ry="20" fill="#0a0606" opacity="0.85" />
          {/* Head */}
          <circle cx="0" cy="22" r="6" fill="#0a0606" opacity="0.85" />
        </g>
      ))}
    </svg>
  );
}

// ─── ATMOSPHERIC PARTICLES ──────────────────────────────────────────
function AtmosphereParticles({ time }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {Array.from({ length: 30 }).map((_, i) => {
        const x = (i * 137 + time * 8) % 100;
        const y = 30 + (i * 19) % 60;
        const opacity = 0.2 + Math.sin(time + i) * 0.15;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: '2px',
              height: '2px',
              background: '#ffd49a',
              boxShadow: '0 0 6px 2px rgba(255,200,140,0.5)',
              opacity,
            }}
          />
        );
      })}
    </div>
  );
}

// ─── IDOL REVEAL ────────────────────────────────────────────────────
function IdolReveal({ pointerNorm, phase }) {
  const [showFinalLine, setShowFinalLine] = useState(false);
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

  useEffect(() => {
    const t = setTimeout(() => setShowFinalLine(true), 6000);
    return () => clearTimeout(t);
  }, []);

  // Eye tracking offset based on cursor (px/py normalized 0-1)
  // We map pointerNorm to a small offset so the eyes "follow"
  const eyeOffsetX = (pointerNorm.x - 0.5) * 8; // ±4px
  const eyeOffsetY = (pointerNorm.y - 0.5) * 6; // ±3px

  // Slow zoom in
  const zoom = 1.0 + Math.min(time / 18, 1) * 0.06;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 3, ease: 'easeIn' }}
      className="absolute inset-0 z-20 overflow-hidden"
    >
      {/* The Durga photo */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${durgaImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: `scale(${zoom})`,
          transformOrigin: 'center 40%',
        }}
      />

      {/* Eye-following overlay — small glowing dots positioned over her eyes that subtly shift */}
      {/* These won't be perfectly aligned with the photo, but the parallax will give the impression of life */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: `translate(${eyeOffsetX}px, ${eyeOffsetY}px)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        {/* Soft kohl-glow over eye area to enhance the gaze */}
        <div
          className="absolute"
          style={{
            top: '23%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90px',
            height: '20px',
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)',
            filter: 'blur(4px)',
            mixBlendMode: 'multiply',
          }}
        />
      </div>

      {/* Subtle warm vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.4) 80%, rgba(0,0,0,0.7) 100%)',
        }}
      />

      {/* Floating diyas / lamps in the dark border around the photo */}
      <FloatingDiyas time={time} />

      {/* Soft flower petals drifting */}
      <FloatingPetals time={time} />

      {/* Final line text */}
      <AnimatePresence>
        {showFinalLine && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-20 z-30 flex justify-center pointer-events-none px-6"
          >
            <p
              className="font-serif italic text-stone-50 text-xl md:text-2xl text-center max-w-2xl leading-relaxed"
              style={{
                textShadow:
                  '0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(0,0,0,0.9), 0 2px 8px rgba(255,180,80,0.3)',
              }}
            >
              the idol watched. I watched the idol.
              <br />
              you would have watched both of us.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FloatingDiyas({ time }) {
  const diyas = [
    { x: 8, y: 78, delay: 0 },
    { x: 92, y: 80, delay: 1.2 },
    { x: 5, y: 35, delay: 2.5 },
    { x: 95, y: 40, delay: 3.8 },
    { x: 12, y: 92, delay: 0.8 },
    { x: 88, y: 90, delay: 2 },
  ];
  return (
    <div className="absolute inset-0 pointer-events-none z-25">
      {diyas.map((d, i) => {
        const flicker = 0.6 + Math.sin(time * 4 + d.delay) * 0.3 + (Math.random() < 0.06 ? -0.2 : 0);
        return (
          <div key={i}
               className="absolute"
               style={{ left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }}>
            {/* Outer glow */}
            <div className="absolute"
                 style={{
                   inset: '-30px',
                   background: 'radial-gradient(circle, rgba(255,180,80,0.5) 0%, transparent 70%)',
                   filter: 'blur(8px)',
                   opacity: flicker,
                 }} />
            {/* Inner flame */}
            <div style={{
              width: '10px',
              height: '14px',
              background: 'radial-gradient(ellipse at center bottom, #ff5020 0%, #ffaa30 30%, #fff080 60%, transparent 100%)',
              borderRadius: '50% 50% 30% 30%',
              opacity: flicker,
              boxShadow: '0 0 10px 3px rgba(255,180,80,0.8)',
            }} />
          </div>
        );
      })}
    </div>
  );
}

function FloatingPetals({ time }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-25">
      {Array.from({ length: 12 }).map((_, i) => {
        const x = (i * 89) % 100;
        const yProgress = ((time * 6 + i * 30) % 130) - 10;
        const drift = Math.sin(time * 0.5 + i) * 4;
        const rotate = (time * 30 + i * 60) % 360;
        return (
          <div key={i}
               className="absolute"
               style={{
                 left: `${x + drift}%`,
                 top: `${yProgress}%`,
                 width: '8px',
                 height: '12px',
                 background: 'radial-gradient(ellipse, #ff8060 0%, #d83020 60%, transparent 100%)',
                 borderRadius: '50% 10% 50% 10%',
                 transform: `rotate(${rotate}deg)`,
                 opacity: 0.7,
                 filter: 'blur(0.3px)',
               }} />
        );
      })}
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
      style={{ background: 'rgba(0,0,0,0.7)' }}
    >
      <motion.p
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 5, delay: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-100 text-2xl md:text-4xl text-center max-w-2xl leading-relaxed"
        style={{
          textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(255,180,80,0.18)',
        }}
      >
        some nights are shaped like
        <br />
        a god you do not believe in.
        <br />
        <span className="text-amber-100">I would have walked this one with you anyway.</span>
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
