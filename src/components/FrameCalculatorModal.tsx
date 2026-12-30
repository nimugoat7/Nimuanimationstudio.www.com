import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ASPECT_RATIOS, AspectRatio, FRAME_RATES } from '../types/idea';

interface FrameCalculatorModalProps {
  onClose: () => void;
}

const ASPECT_META: Record<AspectRatio, { w: number; h: number; res: string; label: string }> = {
  '16:9': { w: 16, h: 9, res: '1920 × 1080 / 3840 × 2160', label: 'Widescreen HD / 4K' },
  '2.39:1': { w: 2.39, h: 1, res: '2048 × 858 / 4096 × 1716', label: 'CinemaScope Anamorphic' },
  '4:3': { w: 4, h: 3, res: '1440 × 1080 / 2880 × 2160', label: 'Classic Academy' },
  '1:1': { w: 1, h: 1, res: '1080 × 1080 / 2160 × 2160', label: 'Square Feed / Loop' },
  '9:16': { w: 9, h: 16, res: '1080 × 1920 / 2160 × 3840', label: 'Vertical Reel / Short' },
};

export function FrameCalculatorModal({ onClose }: FrameCalculatorModalProps) {
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(30);
  const [fpsString, setFpsString] = useState<(typeof FRAME_RATES)[number]>('24 fps');
  const [exposure, setExposure] = useState<1 | 2 | 3>(2);
  const [aspect, setAspect] = useState<AspectRatio>('16:9');

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const fps = parseInt(fpsString, 10) || 24;
  const totalSeconds = Math.max(0, minutes * 60 + seconds);
  const totalFrames = totalSeconds * fps;
  const uniqueDrawings = Math.ceil(totalFrames / exposure);
  const estimatedHoursAt20Min = ((uniqueDrawings * 6) / 60).toFixed(1);
  const selectedAspect = ASPECT_META[aspect];

  // Fit aspect guide box inside 280x160 preview container
  const boxScale = Math.min(240 / selectedAspect.w, 136 / selectedAspect.h);
  const previewW = Math.round(selectedAspect.w * boxScale);
  const previewH = Math.round(selectedAspect.h * boxScale);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="frame-calc-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[680px] overflow-hidden rounded-2xl border border-[#E3E3DE] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3E3DE] px-6 py-4">
          <div>
            <h2 id="frame-calc-title" className="font-display text-xl font-bold text-[#141413]">
              Frame &amp; Aspect Calculator
            </h2>
            <p className="text-xs text-[#6E6E69]">
              Plan total frames, drawing count, and safe framing before starting production.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#52524E] hover:bg-[#EFEFED] hover:text-[#141413] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Runtime & FPS Inputs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="calc-min" className="block text-xs font-medium text-[#52524E]">
                Minutes
              </label>
              <input
                id="calc-min"
                type="number"
                min={0}
                max={180}
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 font-mono text-sm text-[#141413] tabular-nums focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="calc-sec" className="block text-xs font-medium text-[#52524E]">
                Seconds
              </label>
              <input
                id="calc-sec"
                type="number"
                min={0}
                max={59}
                value={seconds}
                onChange={(e) =>
                  setSeconds(Math.min(59, Math.max(0, Number(e.target.value) || 0)))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 font-mono text-sm text-[#141413] tabular-nums focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="calc-fps" className="block text-xs font-medium text-[#52524E]">
                Frame rate
              </label>
              <select
                id="calc-fps"
                value={fpsString}
                onChange={(e) => setFpsString(e.target.value as (typeof FRAME_RATES)[number])}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 font-mono text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
              >
                {FRAME_RATES.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-exp" className="block text-xs font-medium text-[#52524E]">
                Animated on
              </label>
              <select
                id="calc-exp"
                value={exposure}
                onChange={(e) => setExposure(Number(e.target.value) as 1 | 2 | 3)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
              >
                <option value={1}>On 1s (every frame)</option>
                <option value={2}>On 2s (half)</option>
                <option value={3}>On 3s (stylized)</option>
              </select>
            </div>
          </div>

          {/* Calculated Output Strip */}
          <dl className="grid grid-cols-3 gap-4 rounded-xl border border-[#E3E3DE] bg-[#F7F7F5] p-4">
            <div>
              <dt className="text-xs text-[#6E6E69]">Total timeline frames</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                {totalFrames.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E69]">Unique drawings</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#2563EB] tabular-nums">
                {uniqueDrawings.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E69]">Est. rough pass</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                {estimatedHoursAt20Min}h
              </dd>
            </div>
          </dl>

          {/* Aspect Ratio Safe-Frame Preview */}
          <div className="border-t border-[#E3E3DE] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#141413]">Aspect ratio frame guide</p>
              <div className="flex items-center gap-1 rounded-lg bg-[#EFEFED] p-1">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspect(ratio)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                      aspect === ratio
                        ? 'bg-white font-medium text-[#141413] shadow-sm'
                        : 'text-[#52524E] hover:text-[#141413]'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center gap-4 rounded-xl bg-[#070B14] p-6 sm:flex-row sm:justify-between">
              <div className="flex h-[156px] w-full sm:w-[260px] items-center justify-center">
                <div
                  className="relative flex items-center justify-center border border-[#60A5FA] bg-[#2563EB]/15 transition-all duration-200"
                  style={{ width: `${previewW}px`, height: `${previewH}px` }}
                >
                  {/* Action-safe inner frame */}
                  <div className="absolute inset-[8%] border border-dashed border-white/35" />
                  <span className="font-mono text-xs text-white">{aspect}</span>
                </div>
              </div>

              <div className="text-center sm:text-left sm:flex-1 sm:pl-6">
                <p className="font-display text-lg font-semibold text-white">
                  {selectedAspect.label}
                </p>
                <p className="mt-1 font-mono text-xs text-[#93C5FD]">
                  {selectedAspect.res}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-white/70">
                  Inner dashed border marks the standard 90% action-safe zone for titles and key motion framing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
