'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const TARGET_VOLUME = 0.35;
const FADE_DURATION_MS = 1400;

interface AudioContextValue {
  isPlaying: boolean;
  isMuted: boolean;
  isAvailable: boolean;
  unlockAudio: () => void;
  toggleMute: () => void;
}

const AudioControlContext = createContext<AudioContextValue>({
  isPlaying: false,
  isMuted: false,
  isAvailable: true,
  unlockAudio: () => {},
  toggleMute: () => {},
});

export function useAudioControl(): AudioContextValue {
  return useContext(AudioControlContext);
}

/**
 * Ambient HTML5 background soundtrack controller:
 * - Preloads /audio/music.mp3 with graceful silent fallback if unavailable
 * - Auto-unlocks playback on first user interaction (Preloader ENTER, click, key, wheel, touch)
 * - Smoothly ramps volume up to 0.35
 */
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);
  const mutedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (target: number, durationMs = FADE_DURATION_MS, onDone?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      cancelFade();

      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = 1 - Math.pow(1 - t, 3);
        audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const startPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !isAvailable || mutedRef.current) return;

    if (!audio.paused) {
      unlockedRef.current = true;
      setIsPlaying(true);
      return;
    }

    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          unlockedRef.current = true;
          if (!mutedRef.current) {
            setIsPlaying(true);
            fadeVolumeTo(TARGET_VOLUME);
          } else {
            audio.pause();
          }
        })
        .catch(() => {
          // Autoplay blocked until a trusted gesture; keep listeners active
        });
    }
  }, [fadeVolumeTo, isAvailable]);

  const unlockAudio = useCallback(() => {
    if (mutedRef.current || !isAvailable) return;
    startPlayback();
  }, [isAvailable, startPlayback]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (!audio || !isAvailable) return;

    if (nextMuted) {
      setIsPlaying(false);
      fadeVolumeTo(0, 320, () => {
        if (mutedRef.current) {
          audio.pause();
        }
      });
    } else {
      startPlayback();
    }
  }, [fadeVolumeTo, isAvailable, startPlayback]);

  useEffect(() => {
    const handleGesture = () => {
      if (unlockedRef.current || mutedRef.current) return;
      startPlayback();
    };

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'click',
      'keydown',
      'touchstart',
      'wheel',
      'scroll',
    ];

    events.forEach((ev) => window.addEventListener(ev, handleGesture, { passive: true }));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleGesture));
      cancelFade();
    };
  }, [cancelFade, startPlayback]);

  return (
    <AudioControlContext.Provider
      value={{ isPlaying, isMuted, isAvailable, unlockAudio, toggleMute }}
    >
      <audio
        ref={audioRef}
        src="/audio/music.mp3"
        loop
        preload="auto"
        onError={() => {
          setIsAvailable(false);
          setIsPlaying(false);
        }}
      />
      {children}
    </AudioControlContext.Provider>
  );
}

/**
 * Top-right glassmorphic Navbar sound button with animated 3-bar equalizer wave
 * and SOUND ON / OFF mute toggle.
 */
export default function AudioController() {
  const { isPlaying, isMuted, isAvailable, toggleMute } = useAudioControl();
  const active = isPlaying && !isMuted && isAvailable;

  return (
    <button
      type="button"
      data-magnetic
      onClick={toggleMute}
      aria-label={active ? 'Mute ambient audio' : 'Unmute ambient audio'}
      aria-pressed={active}
      title={active ? 'SOUND ON — Click to mute' : 'SOUND OFF — Click to play'}
      className={`group inline-flex h-8 items-center gap-2 rounded-full border px-2.5 font-mono text-[10px] tracking-[0.08em] transition-all sm:px-3 ${
        active
          ? 'border-[#FF8A00]/60 bg-[#FF3B00]/16 text-white shadow-[0_0_16px_rgba(255,138,0,0.22)]'
          : 'border-white/12 bg-[#0B0B0F] text-[#9A9A9A] hover:border-white/30 hover:text-white'
      }`}
    >
      {/* 3-bar animated audio equalizer wave */}
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
        <span
          className={`w-[2px] rounded-full transition-all ${
            active
              ? 'h-3 animate-[eqBar_0.85s_ease-in-out_infinite] bg-[#FFB800]'
              : 'h-1 bg-[#66666E]'
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all ${
            active
              ? 'h-3 animate-[eqBar_0.65s_ease-in-out_0.15s_infinite] bg-[#FF3B00]'
              : 'h-1.5 bg-[#66666E]'
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all ${
            active
              ? 'h-3 animate-[eqBar_0.95s_ease-in-out_0.3s_infinite] bg-[#FFB800]'
              : 'h-1 bg-[#66666E]'
          }`}
        />
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        {active ? 'SOUND ON' : 'SOUND OFF'}
      </span>
    </button>
  );
}
