import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CinemaSceneController, INTRO_DURATION, createCinemaVfxScene } from '../three/cinemaScene';
import { CinemaAudioEngine } from '../utils/cinemaAudio';

interface IntroCinematicProps {
  onComplete: () => void;
}

function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.min(seconds, INTRO_DURATION));
  const whole = Math.floor(clamped);
  const tenths = Math.floor((clamped - whole) * 10);
  return `00:${String(whole).padStart(2, '0')}.${tenths}`;
}

export function IntroCinematic({ onComplete }: IntroCinematicProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<CinemaSceneController | null>(null);
  const audioRef = useRef<CinemaAudioEngine | null>(null);
  const completedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 480);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const audio = new CinemaAudioEngine();
    audioRef.current = audio;

    const container = mountRef.current;
    let controller: CinemaSceneController | null = null;
    if (container) {
      try {
        controller = createCinemaVfxScene({
          container,
          mode: 'intro',
          onProgress: (seconds) => {
            setProgress(seconds);
            if (seconds >= 3.85) {
              audioRef.current?.triggerTitleReveal();
            }
          },
          onContextLost: () => setFallbackActive(true),
        });
        controllerRef.current = controller;
      } catch {
        setFallbackActive(true);
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntro();
      } else if (event.key === ' ') {
        event.preventDefault();
        setIsPlaying((prev) => {
          const next = !prev;
          controllerRef.current?.setPlaying(next);
          return next;
        });
      } else if (event.key === 'h' || event.key === 'H') {
        setControlsCollapsed((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      controller?.dispose();
      controllerRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Graceful fallback timer if WebGL failed to initialize
  useEffect(() => {
    if (!fallbackActive || !isPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(INTRO_DURATION, prev + 0.1));
    }, 100);
    return () => window.clearInterval(interval);
  }, [fallbackActive, isPlaying]);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    if (next && progress >= INTRO_DURATION - 0.05) {
      handleReplay();
      return;
    }
    setIsPlaying(next);
    controllerRef.current?.setPlaying(next);
  };

  const handleReplay = () => {
    audioRef.current?.reset();
    setProgress(0);
    setIsPlaying(true);
    controllerRef.current?.setTime(0);
    controllerRef.current?.setPlaying(true);
    if (soundOn) {
      audioRef.current?.triggerIntroPulse();
    }
  };

  const handleScrub = (seconds: number) => {
    setProgress(seconds);
    controllerRef.current?.setTime(seconds);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    audioRef.current?.setMuted(!next);
    if (next) {
      if (progress < 3.6) {
        audioRef.current?.triggerIntroPulse();
      } else {
        audioRef.current?.triggerTitleReveal();
      }
    }
  };

  // Shot timing
  const isShot1 = progress < 1.9;
  const isShot2 = progress >= 1.9 && progress < 3.85;
  const isShot3 = progress >= 3.85;
  const showEnterCta = progress >= 5.2;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#050811] text-white ${
        exiting ? 'cinema-curtain-exit' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Nimalane 3D animated studio intro"
    >
      {/* Isolated WebGL 3D VFX Canvas Mount */}
      {!fallbackActive ? (
        <div ref={mountRef} className="absolute inset-0 overflow-hidden bg-[#050811]" />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(37,99,235,0.42),transparent_52%),radial-gradient(circle_at_68%_65%,rgba(245,158,11,0.22),transparent_42%),#050811]"
        />
      )}

      {/* Subtle cinema letterbox framing + radial vignette for legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,8,17,0.08)_0%,rgba(5,8,17,0.58)_85%,rgba(5,8,17,0.88)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 sm:h-16 bg-gradient-to-b from-[#03050B] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#03050B] via-[#03050B]/65 to-transparent"
      />

      {/* Minimal Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <span className="font-display text-sm font-semibold tracking-wider text-white/85 uppercase">
          Nimalane Studio
        </span>

        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#050811]/80 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/45 hover:bg-[#0D1528] cursor-pointer"
        >
          <span>Skip intro</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Unobstructed Animated Title Sequence */}
      <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {isShot1 && (
          <div key="shot-1" className="cinema-fade-up max-w-2xl">
            <p className="text-xs font-medium tracking-[0.26em] text-[#93C5FD] uppercase">
              Animation &amp; Visual Effects
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
              Every frame begins in the dark.
            </h1>
          </div>
        )}

        {isShot2 && (
          <div key="shot-2" className="cinema-fade-up max-w-3xl">
            <p className="font-mono text-xs tracking-[0.2em] text-[#FBBF24] uppercase">
              Showreel &amp; Storyboard Archive
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white text-balance sm:text-5xl">
              2D Hand-Drawn · 3D CG · Stop Motion · VFX
            </h1>
          </div>
        )}

        {isShot3 && (
          <div key="shot-3" className="cinema-fade-up flex flex-col items-center">
            <p className="text-xs font-medium tracking-[0.32em] text-[#93C5FD] uppercase">
              Directed &amp; Created By
            </p>
            <h1 className="mt-3 font-display text-5xl font-bold tracking-[0.14em] text-white sm:text-7xl lg:text-8xl uppercase drop-shadow-[0_12px_38px_rgba(37,99,235,0.45)]">
              Nimalane
            </h1>
            <div
              aria-hidden="true"
              className="cinema-flare-sweep mt-4 h-[2px] w-48 sm:w-80 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent"
            />
            <p className="mt-4 text-sm sm:text-base tracking-wide text-white/80">
              Animation Ideas, 3D Visuals &amp; Creative Direction
            </p>

            {showEnterCta && (
              <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3 cinema-fade-up">
                <button
                  type="button"
                  onClick={finishIntro}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
                >
                  <span>Enter Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/25 bg-[#0A1020]/85 px-5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-[#121D36] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Replay</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Unified Bottom Cinema Dock (solid/rgba — no backdrop-filter over WebGL) */}
      <div className="relative z-10 flex flex-col items-center px-4 pb-5">
        <button
          type="button"
          onClick={() => setControlsCollapsed((prev) => !prev)}
          className="mb-2 inline-flex items-center gap-1 rounded-t-md bg-[#0A1020]/88 px-3 py-1 text-[11px] font-medium text-white/75 border border-b-0 border-white/15 transition-colors hover:text-white cursor-pointer"
          aria-expanded={!controlsCollapsed}
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide controls</span>
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="flex w-full max-w-[780px] flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-[#0A1020]/90 px-4 py-2.5 sm:flex-nowrap">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause intro' : 'Play intro'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              {isPlaying && progress < INTRO_DURATION - 0.05 ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay intro"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <div className="flex flex-1 items-center gap-3 min-w-[160px]">
              <input
                type="range"
                min={0}
                max={INTRO_DURATION}
                step={0.05}
                value={progress}
                onChange={(event) => handleScrub(Number(event.target.value))}
                aria-label="Scrub intro timeline"
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-[#3B82F6]"
              />
              <span className="font-mono text-xs text-white/80 tabular-nums shrink-0">
                {formatTimecode(progress)} / 00:08.0
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundOn ? 'Mute intro audio' : 'Unmute intro audio'}
              aria-pressed={soundOn}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer ${
                soundOn
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
              }`}
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Sound off'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
