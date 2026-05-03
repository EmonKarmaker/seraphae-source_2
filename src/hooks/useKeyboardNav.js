import { useEffect } from 'react';

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    }
  } catch (err) {
    console.warn('Fullscreen failed:', err);
  }
}

export function useKeyboardNav({ onNext, onPrev, onTogglePause, onToggleMute, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;
    const handler = (e) => {
      // Avoid hijacking when user is typing in an input
      const tag = e.target.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          onNext?.();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          onPrev?.();
          break;
        case ' ':
          e.preventDefault();
          onTogglePause?.();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          onToggleMute?.();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNext, onPrev, onTogglePause, onToggleMute, enabled]);
}
