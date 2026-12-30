import { useState } from 'react';
import { FrameMotif } from '../types/idea';

interface FrameArtworkProps {
  src?: string;
  alt: string;
  title: string;
  palette: string[];
  motif: FrameMotif;
  className?: string;
  aspectClass?: string;
  imgClassName?: string;
}

export function FrameArtwork({
  src,
  alt,
  title,
  palette,
  motif,
  className = '',
  aspectClass = 'aspect-[4/3]',
  imgClassName = '',
}: FrameArtworkProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !src || hasError;

  const primary = palette[0] || '#1E293B';
  const secondary = palette[1] || '#2563EB';
  const tertiary = palette[2] || '#94A3B8';
  const light = palette[3] || '#F1F5F9';

  if (showFallback) {
    return (
      <div
        className={`relative overflow-hidden select-none ${aspectClass} ${className}`}
        style={{ backgroundColor: primary }}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 800 600"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {motif === 'horizon' && (
            <>
              <rect width="800" height="600" fill={primary} />
              <circle cx="580" cy="210" r="88" fill={light} fillOpacity="0.18" />
              <path d="M0 360 Q220 310 430 355 T800 330 L800 600 L0 600 Z" fill={secondary} fillOpacity="0.55" />
              <path d="M0 440 Q260 400 500 450 T800 420 L800 600 L0 600 Z" fill={tertiary} fillOpacity="0.32" />
              <line x1="0" y1="360" x2="800" y2="360" stroke={light} strokeOpacity="0.18" strokeWidth="1" />
            </>
          )}
          {motif === 'arches' && (
            <>
              <rect width="800" height="600" fill={light} fillOpacity="0.06" />
              <path d="M120 600 L120 260 A140 140 0 0 1 400 260 L400 600 Z" fill={secondary} fillOpacity="0.6" />
              <path d="M360 600 L360 320 A160 160 0 0 1 680 320 L680 600 Z" fill={tertiary} fillOpacity="0.3" />
              <rect x="0" y="490" width="800" height="110" fill={primary} fillOpacity="0.65" />
              <line x1="80" y1="120" x2="720" y2="120" stroke={light} strokeOpacity="0.2" strokeWidth="2" />
            </>
          )}
          {motif === 'aperture' && (
            <>
              <rect width="800" height="600" fill={primary} />
              <circle cx="400" cy="300" r="240" fill="none" stroke={tertiary} strokeOpacity="0.28" strokeWidth="1.5" />
              <circle cx="400" cy="300" r="165" fill={secondary} fillOpacity="0.35" />
              <circle cx="400" cy="300" r="82" fill={light} fillOpacity="0.2" />
              <line x1="400" y1="40" x2="400" y2="560" stroke={light} strokeOpacity="0.14" strokeWidth="1" />
              <line x1="120" y1="300" x2="680" y2="300" stroke={light} strokeOpacity="0.14" strokeWidth="1" />
            </>
          )}
          {motif === 'grid' && (
            <>
              <rect width="800" height="600" fill={primary} />
              <path
                d="M160 0 V600 M320 0 V600 M480 0 V600 M640 0 V600 M0 150 H800 M0 300 H800 M0 450 H800"
                stroke={light}
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <rect x="160" y="150" width="320" height="300" fill={secondary} fillOpacity="0.38" />
              <polygon points="480,150 640,300 480,450" fill={tertiary} fillOpacity="0.3" />
            </>
          )}
          {motif === 'waves' && (
            <>
              <rect width="800" height="600" fill={primary} />
              <path d="M-40 240 C160 170 320 310 520 220 C660 160 760 200 840 240" fill="none" stroke={light} strokeOpacity="0.22" strokeWidth="2" />
              <path d="M-40 310 C180 240 340 380 540 290 C680 230 760 270 840 310" fill="none" stroke={secondary} strokeOpacity="0.65" strokeWidth="3" />
              <path d="M-40 390 C170 320 360 450 560 360 C690 300 760 340 840 390" fill="none" stroke={tertiary} strokeOpacity="0.4" strokeWidth="2" />
              <path d="M-40 470 C190 400 360 520 580 440 C700 390 770 420 840 470 L840 600 L-40 600 Z" fill={secondary} fillOpacity="0.28" />
            </>
          )}
        </svg>

        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
          <p className="font-display text-lg sm:text-xl font-semibold leading-tight text-white/95 line-clamp-2">
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EAEAE5] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
