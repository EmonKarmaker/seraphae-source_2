import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * ChapterHeavenly (Chapter 7) — "Heavenly" by Cigarettes After Sex
 *
 * The Sun and Moon: a 7-day ritual. She drags the sun/moon across the sky
 * to live through each day. At sunrise, a morning poem appears. At sunset,
 * a night poem + the song he recommended that night. After 7 days, the
 * accumulation of unanswered devotion is shown as the chapter's final card.
 *
 * Real content — these are the actual poems Emon sent her, and the actual
 * songs from his playlist for her.
 */

const DAYS = [
  {
    day: 1,
    morning: 'Good day, sun warm. keep your spirit calm.',
    night: 'Good night, stars above. sending you quiet love.',
    song: { title: 'Heavenly', artist: 'Cigarettes After Sex' },
  },
  {
    day: 2,
    morning: 'Morning wakes, skies new. something waits for you.',
    night: 'Night falls, soft and deep. drift into gentle sleep.',
    song: { title: 'Flowers In December', artist: 'Mazzy Star' },
  },
  {
    day: 3,
    morning: 'Day begins, step light. let your path feel right.',
    night: 'Moon glows, calm air. dreams will find you there.',
    song: { title: 'exile', artist: 'Taylor Swift, Bon Iver' },
  },
  {
    day: 4,
    morning: 'Fresh hours, winds play. ease into your day.',
    night: 'Close your eyes, let go. where soft dreams flow.',
    song: { title: 'Falling In Love', artist: 'Cigarettes After Sex' },
  },
  {
    day: 5,
    morning: 'Sun climbs, time grows. take it as it goes.',
    night: 'Stars blink, skies slow. let your dreams glow.',
    song: { title: 'Amar Dehokhan', artist: 'Odd Signature' },
  },
  {
    day: 6,
    morning: 'New light, fresh air. joy will find you there.',
    night: 'Sleep calm, night wide. peace by your side.',
    song: { title: 'Photograph', artist: 'Ed Sheeran' },
  },
  {
    day: 7,
    morning: 'Morning calls your name. go play your game.',
    night: 'Quiet night, soft air. someone\u2019s thinking, take care.',
    song: { title: 'Heavenly', artist: 'Cigarettes After Sex' },
    note: 'the same song from day one. I always come back to it.',
  },
];

export default function ChapterHeavenly({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro -> ritual -> final -> end
  const [dayIdx, setDayIdx] = useState(0);
  // What the user has collected for the CURRENT day:
  // - 'morning'  collected when sun reaches morning position
  // - 'night'    collected when moon reaches night position
  const [collectedToday, setCollectedToday] = useState(new Set());
  // The currently-displayed message overlay (poem/song)
  const [overlay, setOverlay] = useState(null); // { type: 'morning' | 'night-poem' | 'night-song', day, content }
  // Sky position: 0..1 represents one full day cycle.
  //   0.00 = pre-dawn (dark)
  //   0.10 = sunrise (sun rises on left horizon)
  //   0.25 = morning peak (sun at top-left)
  //   0.50 = sunset (sun setting on right horizon)
  //   0.55 = early night
  //   0.65 = moonrise (moon rises on left horizon)
  //   0.80 = midnight peak (moon at top)
  //   0.95 = moonset (moon setting on right)
  //   1.00 = pre-dawn again
  const [skyPosition, setSkyPosition] = useState(0.05); // smoothed/displayed position
  const targetPositionRef = useRef(0.05);              // raw target from cursor

  // Lock interaction during overlays + intro
  const interactionLocked = phase !== 'ritual' || overlay !== null;

  // Intro auto-advances
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => setPhase('ritual'), 7500);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Pointer interaction — drag the sun/moon by horizontal cursor position
  useEffect(() => {
    if (interactionLocked) return;
    const handleMove = (e) => {
      let cx;
      if (e.touches && e.touches[0]) cx = e.touches[0].clientX;
      else cx = e.clientX;
      if (cx == null) return;
      // Cursor X (0..innerWidth) maps directly to skyPosition (0..1)
      // 0% = pre-dawn, 25% = morning, 50% = sunset, 75% = night, 100% = pre-dawn again
      const target = Math.max(0, Math.min(1, cx / window.innerWidth));
      targetPositionRef.current = target;
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
    };
  }, [interactionLocked]);

  // Smooth animation loop — eases skyPosition toward targetPositionRef.current
  useEffect(() => {
    let raf;
    const tick = () => {
      setSkyPosition((prev) => {
        const target = targetPositionRef.current;
        const diff = target - prev;
        if (Math.abs(diff) < 0.0005) return target;
        // Easing factor: smaller = smoother but slower; ~0.06 feels natural
        return prev + diff * 0.06;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // When day resets, also reset target so we don't snap back to old cursor pos
  useEffect(() => {
    targetPositionRef.current = skyPosition;
  }, [dayIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Detect when sun is at "morning peak" (around skyPosition 0.20-0.32) — collect morning if not yet
  // Detect when moon is at "night peak" (around skyPosition 0.75-0.85) — collect night
  useEffect(() => {
    if (interactionLocked) return;
    if (!collectedToday.has('morning') && skyPosition > 0.20 && skyPosition < 0.32) {
      setCollectedToday((s) => new Set(s).add('morning'));
      setOverlay({
        type: 'morning',
        day: dayIdx + 1,
        poem: DAYS[dayIdx].morning,
      });
    } else if (!collectedToday.has('night') && skyPosition > 0.75 && skyPosition < 0.85) {
      setCollectedToday((s) => new Set(s).add('night'));
      setOverlay({
        type: 'night',
        day: dayIdx + 1,
        poem: DAYS[dayIdx].night,
        song: DAYS[dayIdx].song,
        note: DAYS[dayIdx].note,
      });
    }
  }, [skyPosition, collectedToday, dayIdx, interactionLocked]);

  const dismissOverlay = () => {
    setOverlay(null);
    // Once both morning and night collected, advance to the next day
    if (collectedToday.size >= 2) {
      // Advance to next day
      if (dayIdx + 1 >= DAYS.length) {
        setPhase('final');
      } else {
        setDayIdx((i) => i + 1);
        setCollectedToday(new Set());
        targetPositionRef.current = 0.02;
        setSkyPosition(0.02); // reset to pre-dawn for next day
      }
    }
  };

  // After final phase plays for a while, end
  useEffect(() => {
    if (phase === 'final') {
      const t = setTimeout(() => setPhase('end'), 14000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return (
    <div className="page-stage" style={{ background: '#020410', overflow: 'hidden' }}>
      {/* Sky backdrop — depends on skyPosition */}
      <SkyBackdrop position={skyPosition} />

      {/* Stars (visible especially at night) */}
      <Stars position={skyPosition} />

      {/* Sun + moon */}
      <CelestialBody position={skyPosition} interactionLocked={interactionLocked} />

      {/* Horizon hint */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: '12%',
          background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* Day counter */}
      {phase === 'ritual' && (
        <DayCounter dayIdx={dayIdx} collectedToday={collectedToday} />
      )}

      {/* Hint at first day */}
      {phase === 'ritual' && dayIdx === 0 && collectedToday.size === 0 && !overlay && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.55, 0.55, 0] }}
          transition={{ duration: 12, times: [0, 0.1, 0.85, 1] }}
          className="absolute inset-x-0 top-32 z-30 flex justify-center pointer-events-none px-6"
        >
          <p
            className="font-serif italic text-stone-200 text-base text-center max-w-md"
            style={{ textShadow: '0 0 14px rgba(0,0,0,0.95)' }}
          >
            move your cursor across the screen
            <br />
            <span className="text-stone-400 text-sm">to take the sun across the sky</span>
          </p>
        </motion.div>
      )}

      {/* Intro overlay */}
      <AnimatePresence>
        {phase === 'intro' && <IntroOverlay />}
      </AnimatePresence>

      {/* Message overlay (morning poem / night poem + song) */}
      <AnimatePresence>
        {overlay && <MessageOverlay overlay={overlay} onDismiss={dismissOverlay} />}
      </AnimatePresence>

      {/* Final accumulation card */}
      <AnimatePresence>
        {phase === 'final' && <FinalAccumulation />}
      </AnimatePresence>

      {/* End screen */}
      <AnimatePresence>
        {phase === 'end' && <EndScreen onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ─── INTRO ──────────────────────────────────────────────────────────
function IntroOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2.5 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(2,4,16,0.92)' }}
    >
      <motion.p
        initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 3, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-100 text-xl md:text-2xl text-center max-w-2xl leading-relaxed mb-6"
        style={{ textShadow: '0 0 20px rgba(180,200,255,0.3)' }}
      >
        this is the song of how I feel about you.
        <br />
        quiet. slow. certain.
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.65 }}
        transition={{ duration: 2, delay: 3.5 }}
        className="font-serif italic text-blue-200 text-sm md:text-base text-center"
        style={{ textShadow: '0 0 14px rgba(180,200,255,0.4)' }}
      >
        live a week with me.
      </motion.p>
    </motion.div>
  );
}

// ─── SKY BACKDROP — color depends on sky position ───────────────────
// Position scale (0..1):
//   0.00  pre-dawn (deep purple-blue)
//   0.10  sunrise (pink-orange-warm)
//   0.25  morning (bright soft warm)
//   0.40  late afternoon (warm)
//   0.50  sunset (orange-red-violet)
//   0.60  dusk / blue hour
//   0.75  night (deep blue-navy)
//   0.95  late night to pre-dawn
function SkyBackdrop({ position }) {
  // Smoothly interpolate through key sky color stops
  // Each stop: [position, [topColor, midColor, bottomColor]]
  const stops = [
    { p: 0.00, colors: ['#0a0420', '#1a0a2a', '#2a142a'] },         // pre-dawn deep purple
    { p: 0.08, colors: ['#3a1838', '#7a2a40', '#d8703a'] },         // dawn pink-orange
    { p: 0.18, colors: ['#ffb070', '#ffd49a', '#fff0c8'] },         // sunrise warm
    { p: 0.30, colors: ['#a8d8f0', '#c8e8f0', '#fff0d0'] },         // morning bright
    { p: 0.45, colors: ['#80b8e0', '#b0d8e8', '#f0e0c8'] },         // afternoon
    { p: 0.50, colors: ['#3a1830', '#8a3a30', '#d85020'] },         // sunset
    { p: 0.58, colors: ['#1a1838', '#3a2a58', '#5a3858'] },         // dusk
    { p: 0.70, colors: ['#0a0820', '#1a1838', '#2a1a3a'] },         // early night
    { p: 0.85, colors: ['#020410', '#080a20', '#1a0a30'] },         // deep night
    { p: 1.00, colors: ['#0a0420', '#1a0a2a', '#2a142a'] },         // back to pre-dawn
  ];

  // Find the two stops we're between
  let i = 0;
  while (i < stops.length - 1 && position > stops[i + 1].p) i++;
  const a = stops[i];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const t = (position - a.p) / Math.max(0.0001, b.p - a.p);

  // Interpolate each color
  const lerpColor = (cA, cB, t) => {
    const ah = parseInt(cA.slice(1), 16);
    const bh = parseInt(cB.slice(1), 16);
    const ar = (ah >> 16) & 0xff, ag = (ah >> 8) & 0xff, ab = ah & 0xff;
    const br = (bh >> 16) & 0xff, bg = (bh >> 8) & 0xff, bb = bh & 0xff;
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bv = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bv})`;
  };

  const topColor = lerpColor(a.colors[0], b.colors[0], t);
  const midColor = lerpColor(a.colors[1], b.colors[1], t);
  const botColor = lerpColor(a.colors[2], b.colors[2], t);

  return (
    <div
      className="absolute inset-0"
      style={{
        background: `linear-gradient(180deg, ${topColor} 0%, ${midColor} 50%, ${botColor} 100%)`,
      }}
    />
  );
}

// ─── STARS ──────────────────────────────────────────────────────────
function Stars({ position }) {
  // Stars opacity: visible during night, hidden during day
  // Position scale: 0 = pre-dawn, 0.25 = morning peak, 0.5 = sunset, 0.8 = night peak, 1 = pre-dawn
  // Stars should be:
  //   0.00 - 0.05: visible (pre-dawn)
  //   0.05 - 0.15: fading out (sunrise)
  //   0.15 - 0.50: hidden (day)
  //   0.50 - 0.65: fading in (sunset/dusk)
  //   0.65 - 0.95: visible (night)
  //   0.95 - 1.00: visible (pre-dawn)
  let starOpacity = 0;
  if (position < 0.05) starOpacity = 1;
  else if (position < 0.15) starOpacity = (0.15 - position) / 0.10; // fade out 1->0
  else if (position < 0.50) starOpacity = 0;
  else if (position < 0.65) starOpacity = (position - 0.50) / 0.15; // fade in 0->1
  else if (position < 0.95) starOpacity = 1;
  else starOpacity = 1;
  starOpacity = Math.max(0, Math.min(1, starOpacity));

  // Generate 80 stars deterministically
  const stars = Array.from({ length: 80 }).map((_, i) => ({
    id: i,
    x: ((i * 137.5) % 100),
    y: 5 + ((i * 73.3) % 65),
    size: 0.8 + ((i * 17) % 10) * 0.15,
    delay: (i * 0.13) % 3,
  }));

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: starOpacity }}
    >
      {stars.map((s) => (
        <motion.div
          key={s.id}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2 + (s.id % 3), repeat: Infinity, delay: s.delay }}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: '#fffaf0',
            boxShadow: `0 0 ${s.size * 4}px ${s.size}px rgba(255,250,240,0.6)`,
          }}
        />
      ))}
    </div>
  );
}

// ─── CELESTIAL BODY (sun + moon, both visible at proper times) ──────
// Sky position scale (0..1):
//   0.00 - 0.05  pre-dawn (no sun, stars visible)
//   0.05 - 0.10  SUN RISES from left horizon
//   0.10 - 0.25  morning, sun climbing left side
//   0.25         SUN PEAK (top of sky, slightly left of center)
//   0.25 - 0.45  afternoon, sun descending right side
//   0.45 - 0.50  SUN SETS on right horizon
//   0.50 - 0.55  twilight (sun gone, moon not yet)
//   0.55 - 0.60  MOON RISES from left horizon
//   0.60 - 0.80  evening to night, moon climbing
//   0.80         MOON PEAK (top of sky)
//   0.80 - 0.95  late night, moon descending
//   0.95         MOON SETS on right horizon
//   0.95 - 1.00  pre-dawn (no moon)
function CelestialBody({ position, interactionLocked }) {
  // Compute SUN: phase = how far along the day arc (0 = sunrise, 1 = sunset)
  // Day arc spans skyPosition 0.05 to 0.50 → sun goes through full arc
  const sunPhase = (position - 0.05) / 0.45; // 0..1 across the day
  const sunVisible = sunPhase >= 0 && sunPhase <= 1;

  // Compute MOON: phase = how far along the night arc
  // Night arc spans skyPosition 0.55 to 0.95
  const moonPhase = (position - 0.55) / 0.40; // 0..1 across the night
  const moonVisible = moonPhase >= 0 && moonPhase <= 1;

  // Compute fade-in/fade-out for each body (smooth horizon entry/exit)
  // Sun fades from 0->1 in first 10% of arc, holds at 1, fades 1->0 in last 10%
  let sunOpacity = 0;
  if (sunVisible) {
    if (sunPhase < 0.10) sunOpacity = sunPhase / 0.10;
    else if (sunPhase > 0.90) sunOpacity = (1 - sunPhase) / 0.10;
    else sunOpacity = 1;
  }
  let moonOpacity = 0;
  if (moonVisible) {
    if (moonPhase < 0.10) moonOpacity = moonPhase / 0.10;
    else if (moonPhase > 0.90) moonOpacity = (1 - moonPhase) / 0.10;
    else moonOpacity = 1;
  }
  sunOpacity = Math.max(0, Math.min(1, sunOpacity));
  moonOpacity = Math.max(0, Math.min(1, moonOpacity));

  // Compute position on the arc:
  // x: -10% (off-screen left) at phase 0, 50% at phase 0.5, 110% (off-screen right) at phase 1
  // y: 110% (below horizon) at phase 0, 15% (top) at phase 0.5, 110% at phase 1
  const computeArc = (phase) => {
    const safePhase = Math.max(0, Math.min(1, phase));
    const x = -10 + safePhase * 120; // -10..110%
    const y = 110 - 95 * Math.sin(safePhase * Math.PI); // 110..15..110
    return { x, y };
  };

  const sunArc = computeArc(sunPhase);
  const moonArc = computeArc(moonPhase);

  return (
    <>
      {/* SUN */}
      {sunVisible && sunOpacity > 0.01 && (
        <div
          className="absolute pointer-events-none z-10"
          style={{
            left: `${sunArc.x}%`,
            top: `${sunArc.y}%`,
            transform: 'translate(-50%, -50%)',
            opacity: sunOpacity,
          }}
        >
          {/* Outer halo */}
          <div
            className="absolute rounded-full"
            style={{
              width: '180px',
              height: '180px',
              left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(circle, rgba(255,200,100,0.35) 0%, rgba(255,170,80,0.15) 35%, rgba(255,170,80,0) 70%)',
              filter: 'blur(8px)',
            }}
          />
          {/* Sun body */}
          <div
            className="rounded-full"
            style={{
              width: '70px', height: '70px',
              background: 'radial-gradient(circle at 35% 30%, #fffae0 0%, #ffe080 35%, #ffb050 70%, #d87020 100%)',
              boxShadow: '0 0 60px 16px rgba(255,200,100,0.6), 0 0 120px 30px rgba(255,170,80,0.3)',
            }}
          />
        </div>
      )}

      {/* MOON */}
      {moonVisible && moonOpacity > 0.01 && (
        <div
          className="absolute pointer-events-none z-10"
          style={{
            left: `${moonArc.x}%`,
            top: `${moonArc.y}%`,
            transform: 'translate(-50%, -50%)',
            opacity: moonOpacity,
          }}
        >
          {/* Outer halo */}
          <div
            className="absolute rounded-full"
            style={{
              width: '160px',
              height: '160px',
              left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(circle, rgba(220,230,255,0.25) 0%, rgba(180,200,240,0.1) 40%, transparent 70%)',
              filter: 'blur(6px)',
            }}
          />
          {/* Moon body */}
          <div
            className="rounded-full relative"
            style={{
              width: '60px', height: '60px',
              background: 'radial-gradient(circle at 30% 30%, #f8f4e8 0%, #e8e2d0 50%, #b0a888 100%)',
              boxShadow: '0 0 40px 8px rgba(220,225,240,0.5), 0 0 80px 20px rgba(180,200,230,0.25)',
            }}
          >
            {/* Moon craters */}
            <div className="absolute" style={{ top: '20%', left: '30%', width: '8px', height: '8px',
              background: 'rgba(120,110,90,0.2)', borderRadius: '50%' }} />
            <div className="absolute" style={{ top: '55%', left: '60%', width: '6px', height: '6px',
              background: 'rgba(120,110,90,0.18)', borderRadius: '50%' }} />
            <div className="absolute" style={{ top: '70%', left: '25%', width: '4px', height: '4px',
              background: 'rgba(120,110,90,0.15)', borderRadius: '50%' }} />
          </div>
        </div>
      )}
    </>
  );
}

// ─── DAY COUNTER ────────────────────────────────────────────────────
function DayCounter({ dayIdx, collectedToday }) {
  return (
    <motion.div
      key={dayIdx}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2 }}
      className="absolute top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none text-center"
    >
      <p
        className="font-mono text-[10px] tracking-[0.4em] text-stone-300 uppercase"
        style={{ textShadow: '0 0 12px rgba(0,0,0,0.95)' }}
      >
        day {dayIdx + 1} of {DAYS.length}
      </p>
      <div className="flex justify-center gap-3 mt-3">
        <div
          className="w-2 h-2 rounded-full transition-all"
          style={{
            background: collectedToday.has('morning') ? '#ffc070' : 'rgba(255,255,255,0.2)',
            boxShadow: collectedToday.has('morning') ? '0 0 8px rgba(255,200,100,0.7)' : 'none',
          }}
        />
        <div
          className="w-2 h-2 rounded-full transition-all"
          style={{
            background: collectedToday.has('night') ? '#b0c8f0' : 'rgba(255,255,255,0.2)',
            boxShadow: collectedToday.has('night') ? '0 0 8px rgba(180,200,240,0.7)' : 'none',
          }}
        />
      </div>
    </motion.div>
  );
}

// ─── MESSAGE OVERLAY ────────────────────────────────────────────────
function MessageOverlay({ overlay, onDismiss }) {
  const isMorning = overlay.type === 'morning';
  const accentColor = isMorning ? '#ffc080' : '#b8c8e8';
  const labelText = isMorning ? 'good morning' : 'good night';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6"
      style={{
        background: 'rgba(2,4,16,0.55)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.96 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-2xl w-full"
      >
        {/* Soft glow background */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse, ${accentColor}33 0%, transparent 60%)`,
            filter: 'blur(40px)',
            inset: '-40px',
          }}
        />

        {/* The message */}
        <div className="relative px-8 py-12 text-center">
          {/* Tag */}
          <p
            className="font-mono text-[10px] tracking-[0.4em] uppercase mb-8"
            style={{ color: accentColor, textShadow: `0 0 10px ${accentColor}80` }}
          >
            day {overlay.day} . {labelText}
          </p>

          {/* The poem */}
          <motion.p
            initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-50 text-2xl md:text-3xl leading-relaxed mb-8"
            style={{
              textShadow: `0 0 20px rgba(0,0,0,0.85), 0 0 40px ${accentColor}40`,
            }}
          >
            {overlay.poem}
          </motion.p>

          {/* Song (only on night) */}
          {overlay.song && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.5, delay: 2.4 }}
              className="mt-10 inline-flex flex-col items-center gap-2"
            >
              <p
                className="font-mono text-[9px] tracking-[0.35em] text-stone-400 uppercase"
                style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
              >
                ♪ song for tonight ♪
              </p>
              <div
                className="px-6 py-3 rounded-sm"
                style={{
                  background: 'rgba(0,0,0,0.4)',
                  border: `1px solid ${accentColor}40`,
                  boxShadow: `0 0 24px ${accentColor}30`,
                }}
              >
                <p
                  className="font-serif italic text-stone-100 text-lg"
                  style={{ textShadow: `0 0 12px ${accentColor}60` }}
                >
                  {overlay.song.title}
                </p>
                <p
                  className="font-serif text-stone-400 text-sm mt-1"
                >
                  {overlay.song.artist}
                </p>
              </div>
            </motion.div>
          )}

          {/* Note (only on certain days) */}
          {overlay.note && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              transition={{ duration: 2, delay: 3.5 }}
              className="font-serif italic text-stone-300 text-sm md:text-base mt-8"
              style={{ textShadow: '0 0 10px rgba(0,0,0,0.95)' }}
            >
              {overlay.note}
            </motion.p>
          )}

          {/* Dismiss button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ duration: 2, delay: overlay.song ? 4.5 : 3 }}
            onClick={onDismiss}
            whileHover={{ opacity: 1 }}
            className="mt-12 font-mono text-[11px] tracking-[0.4em] text-stone-100 transition-opacity"
          >
            {isMorning ? 'NEXT →' : 'NEXT DAY →'}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── FINAL ACCUMULATION ─────────────────────────────────────────────
function FinalAccumulation() {
  const lines = [
    `${DAYS.length} good mornings.`,
    `${DAYS.length} good nights.`,
    `${DAYS.length * 2} poems.`,
    `${DAYS.length} songs.`,
    '∞ thoughts.',
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'rgba(2,4,16,0.85)', backdropFilter: 'blur(2px)' }}
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="font-mono text-[11px] tracking-[0.4em] text-stone-400 uppercase mb-8"
      >
        — a week with you —
      </motion.p>

      <div className="space-y-3 text-center mb-12">
        {lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.8, delay: 1.2 + i * 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-stone-100 text-2xl md:text-3xl"
            style={{
              textShadow: '0 0 18px rgba(180,200,255,0.4), 0 0 40px rgba(180,200,255,0.15)',
              color: line.includes('0 replies') ? '#d8b8b8'
                  : line.includes('∞') ? '#fff' : '#f0e8e0',
            }}
          >
            {line}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

// ─── END SCREEN ─────────────────────────────────────────────────────
function EndScreen({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 7500);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 4 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: '#020410' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 5, delay: 1, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-2xl"
      >
        <p
          className="font-serif italic text-stone-100 text-2xl md:text-3xl leading-relaxed mb-4"
          style={{ textShadow: '0 0 24px rgba(180,200,255,0.25)' }}
        >
          real love does not push.
        </p>
        <p
          className="font-serif italic text-stone-100 text-2xl md:text-3xl leading-relaxed mb-4"
          style={{ textShadow: '0 0 24px rgba(180,200,255,0.25)' }}
        >
          it just keeps showing up.
        </p>
        <p
          className="font-serif italic text-stone-50 text-2xl md:text-3xl leading-relaxed"
          style={{ textShadow: '0 0 24px rgba(255,200,140,0.3), 0 0 48px rgba(255,200,140,0.15)' }}
        >
          I keep showing up.
        </p>
      </motion.div>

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
