import { useEffect, useRef, useState } from 'react';
import { CinemaSceneController, createCinemaVfxScene } from '../three/cinemaScene';

interface Hero3DBackgroundProps {
  className?: string;
}

export function Hero3DBackground({ className = '' }: Hero3DBackgroundProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<CinemaSceneController | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let controller: CinemaSceneController | null = null;
    try {
      controller = createCinemaVfxScene({
        container,
        mode: 'ambient',
        onContextLost: () => setFallbackActive(true),
      });
      if (prefersReduced) {
        controller.setPlaying(false);
        controller.setTime(1.5);
      }
      controllerRef.current = controller;
    } catch {
      setFallbackActive(true);
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!controllerRef.current) return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      controllerRef.current.setPointer(nx, ny);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,rgba(37,99,235,0.34),transparent_48%),radial-gradient(circle_at_20%_80%,rgba(245,158,11,0.16),transparent_45%),#050811] ${className}`}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden bg-[#050811] ${className}`}
    />
  );
}
