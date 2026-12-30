import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';

interface AboutViewProps {
  ideaCount: number;
  beatCount: number;
  onExportAll: () => void;
  onImportFile: (file: File) => void;
  onResetSamples: () => void;
}

export function AboutView({
  ideaCount,
  beatCount,
  onExportAll,
  onImportFile,
  onResetSamples,
}: AboutViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-medium text-[#2563EB]">Studio guide</p>
      <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] text-balance">
        Built for keeping raw animation ideas legible and ready to pitch.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#52524E]">
        Nimalane Animation Studio is a quiet local workspace for animators, directors, and motion designers. Post short loglines, define target frame rates and aspect ratios, attach reference frames, map out color scripts, and refine story beats whenever inspiration strikes.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E3E3DE] pt-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            Where your ideas live
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#52524E]">
            Every post, cover frame, color palette, and story beat saves automatically inside this browser&apos;s local storage. Because no account or cloud server is required, your concepts remain private on this device—export a JSON backup whenever you want to archive or move them to another computer.
          </p>
          <p className="mt-4 text-xs text-[#6E6E69] tabular-nums">
            Currently storing {ideaCount} {ideaCount === 1 ? 'idea' : 'ideas'} and {beatCount} story {beatCount === 1 ? 'beat' : 'beats'} locally.
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            Keyboard shortcuts
          </h2>
          <dl className="mt-3 divide-y divide-[#E3E3DE] text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#52524E]">Post a new animation idea</dt>
              <dd className="font-mono text-xs text-[#141413] bg-[#EFEFED] px-2 py-1 rounded">N</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#52524E]">Focus board search</dt>
              <dd className="font-mono text-xs text-[#141413] bg-[#EFEFED] px-2 py-1 rounded">/</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#52524E]">Close reader or composer</dt>
              <dd className="font-mono text-xs text-[#141413] bg-[#EFEFED] px-2 py-1 rounded">Esc</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-12 rounded-2xl border border-[#E3E3DE] bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[#141413]">
          Manage your local notebook
        </h2>
        <p className="mt-1.5 text-sm text-[#52524E]">
          Download a complete JSON copy of your board, restore from a previous backup, or reload the five sample concepts.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportAll}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3E3DE] bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#52524E]" />
            <span>Import backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onImportFile(file);
                event.target.value = '';
              }
            }}
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E3E3DE] bg-white px-4 py-2 text-sm font-medium text-[#52524E] transition-colors hover:border-[#DC2626]/40 hover:text-[#B91C1C] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restore sample ideas</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetSamples();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] cursor-pointer"
              >
                Confirm restore
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#52524E] hover:bg-[#EFEFED] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
