import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * useAudioManager — manages a pair of <audio> elements and crossfades between them
 * when the chapter changes. Returns controls for play/pause, mute, and an onEnded callback.
 */
export function useAudioManager({ audioUrl, isPlaying, onEnded }) {
  const audioARef = useRef(null);
  const audioBRef = useRef(null);
  const activeRef = useRef('A'); // which element is currently active
  const fadeTimerRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const FADE_DURATION = 1800; // ms
  const FADE_STEPS = 30;
  const TARGET_VOLUME = 0.85;

  // Initialize audio elements once
  useEffect(() => {
    if (!audioARef.current) {
      audioARef.current = new Audio();
      audioARef.current.preload = 'auto';
      audioARef.current.volume = 0;
    }
    if (!audioBRef.current) {
      audioBRef.current = new Audio();
      audioBRef.current.preload = 'auto';
      audioBRef.current.volume = 0;
    }
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      audioARef.current?.pause();
      audioBRef.current?.pause();
    };
  }, []);

  // Handle url change — crossfade
  useEffect(() => {
    if (!audioUrl || !isPlaying) return;

    const incoming = activeRef.current === 'A' ? audioBRef.current : audioARef.current;
    const outgoing = activeRef.current === 'A' ? audioARef.current : audioBRef.current;

    if (!incoming || !outgoing) return;

    // Set up incoming
    incoming.src = audioUrl;
    incoming.volume = 0;
    incoming.currentTime = 0;
    incoming.muted = isMuted;

    // Bind ended event
    const handleEnded = () => {
      if (onEnded) onEnded();
    };
    incoming.onended = handleEnded;
    incoming.ontimeupdate = () => {
      setCurrentTime(incoming.currentTime);
    };
    incoming.onloadedmetadata = () => {
      setDuration(incoming.duration);
    };

    const playPromise = incoming.play();
    if (playPromise) {
      playPromise.catch((err) => {
        console.warn('Audio play prevented:', err);
      });
    }

    // Crossfade
    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    let step = 0;
    const startOutVol = outgoing.volume;
    fadeTimerRef.current = setInterval(() => {
      step++;
      const progress = step / FADE_STEPS;
      incoming.volume = Math.min(TARGET_VOLUME * progress, TARGET_VOLUME);
      outgoing.volume = Math.max(startOutVol * (1 - progress), 0);
      if (step >= FADE_STEPS) {
        clearInterval(fadeTimerRef.current);
        outgoing.pause();
        outgoing.src = '';
      }
    }, FADE_DURATION / FADE_STEPS);

    activeRef.current = activeRef.current === 'A' ? 'B' : 'A';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, isPlaying]);

  // Mute toggle
  useEffect(() => {
    if (audioARef.current) audioARef.current.muted = isMuted;
    if (audioBRef.current) audioBRef.current.muted = isMuted;
  }, [isMuted]);

  // Pause/play toggle
  useEffect(() => {
    const a = audioARef.current;
    const b = audioBRef.current;
    if (!a || !b) return;
    if (isPlaying) {
      [a, b].forEach((el) => {
        if (el.src && el.paused) {
          el.play().catch(() => {});
        }
      });
    } else {
      a.pause();
      b.pause();
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);

  return {
    isMuted,
    toggleMute,
    currentTime,
    duration,
  };
}
