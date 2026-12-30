import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_STAGES, AnimationIdea, IdeaNote, ProductionStage, StoryBeat } from '../types/idea';
import { formatShortDate, generateId } from '../utils/storage';
import { FrameArtwork } from './FrameArtwork';

interface IdeaDetailModalProps {
  idea: AnimationIdea;
  onClose: () => void;
  onEdit: (idea: AnimationIdea) => void;
  onDelete: (id: string) => void;
  onDuplicate: (idea: AnimationIdea) => void;
  onToggleBookmark: (id: string) => void;
  onLike: (id: string) => void;
  onUpdateStage: (id: string, stage: ProductionStage) => void;
  onUpdateBeats: (id: string, beats: StoryBeat[]) => void;
  onAddNote: (id: string, note: IdeaNote) => void;
  onDeleteNote: (id: string, noteId: string) => void;
  onExportMarkdown: (idea: AnimationIdea) => void;
  onNotify: (message: string) => void;
}

export function IdeaDetailModal({
  idea,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleBookmark,
  onLike,
  onUpdateStage,
  onUpdateBeats,
  onAddNote,
  onDeleteNote,
  onExportMarkdown,
  onNotify,
}: IdeaDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'animatic'>('details');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newBeatTitle, setNewBeatTitle] = useState('');
  const [newBeatNote, setNewBeatNote] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('Nimalane');
  const [noteText, setNoteText] = useState('');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Interactive Animatic Flipbook state
  const [animaticPlaying, setAnimaticPlaying] = useState(false);
  const [animaticIndex, setAnimaticIndex] = useState(0);
  const [holdSeconds, setHoldSeconds] = useState<number>(2.5);
  const [loopAnimatic, setLoopAnimatic] = useState(true);

  const beats = idea.beats;
  const notes = idea.notes ?? [];
  const likes = idea.likes ?? 0;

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

  useEffect(() => {
    if (animaticIndex >= beats.length && beats.length > 0) {
      setAnimaticIndex(0);
    }
  }, [beats.length, animaticIndex]);

  useEffect(() => {
    if (!animaticPlaying || beats.length === 0 || activeTab !== 'animatic') return;
    const timer = window.setInterval(() => {
      setAnimaticIndex((prev) => {
        if (prev + 1 < beats.length) return prev + 1;
        if (loopAnimatic) return 0;
        setAnimaticPlaying(false);
        return prev;
      });
    }, holdSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [animaticPlaying, beats.length, activeTab, holdSeconds, loopAnimatic]);

  const handleAddBeat = (event: FormEvent) => {
    event.preventDefault();
    const title = newBeatTitle.trim();
    if (!title) return;
    const updated: StoryBeat[] = [
      ...beats,
      {
        id: generateId('beat'),
        title,
        note: newBeatNote.trim(),
        completed: false,
      },
    ];
    onUpdateBeats(idea.id, updated);
    setNewBeatTitle('');
    setNewBeatNote('');
  };

  const handleAddNoteSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanText = noteText.trim();
    if (!cleanText) return;
    onAddNote(idea.id, {
      id: generateId('note'),
      author: noteAuthor.trim() || 'Nimalane',
      text: cleanText,
      createdAt: new Date().toISOString(),
    });
    setNoteText('');
  };

  const handleToggleBeat = (beatId: string) => {
    onUpdateBeats(
      idea.id,
      beats.map((b) => (b.id === beatId ? { ...b, completed: !b.completed } : b))
    );
  };

  const handleMoveBeat = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= beats.length) return;
    const next = [...beats];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdateBeats(idea.id, next);
  };

  const handleRemoveBeat = (beatId: string) => {
    onUpdateBeats(
      idea.id,
      beats.filter((b) => b.id !== beatId)
    );
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      onNotify(`Copied ${hex} to clipboard`);
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      onNotify(`Color hex: ${hex}`);
    }
  };

  const completedCount = beats.filter((b) => b.completed).length;
  const currentBeat = beats[animaticIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#141413]/55 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative my-4 w-full max-w-[920px] overflow-hidden rounded-2xl border border-[#E3E3DE] bg-white shadow-2xl">
        {/* Top bar inside modal */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E3DE] bg-white/95 px-5 py-3 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-1 rounded-lg bg-[#EFEFED] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('details');
                setAnimaticPlaying(false);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'details'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-[#52524E] hover:text-[#141413]'
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('animatic')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'animatic'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-[#52524E] hover:text-[#141413]'
              }`}
            >
              Animatic preview ({beats.length})
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onLike(idea.id)}
              aria-label={`Applaud idea (${likes})`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-2.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#2563EB]/50 hover:text-[#2563EB] cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5" fill={likes > 0 ? 'currentColor' : 'none'} />
              <span className="tabular-nums">{likes}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(idea.id)}
              aria-label={idea.bookmarked ? 'Remove bookmark' : 'Bookmark idea'}
              aria-pressed={idea.bookmarked}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                idea.bookmarked
                  ? 'bg-[#2563EB]/10 text-[#2563EB]'
                  : 'text-[#52524E] hover:bg-[#EFEFED] hover:text-[#141413]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={idea.bookmarked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => onEdit(idea)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#52524E] transition-colors hover:bg-[#EFEFED] hover:text-[#141413] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Visual Frame or Interactive Animatic Flipbook */}
        {activeTab === 'animatic' ? (
          <div className="bg-[#050811] text-white">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              {beats.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <p className="font-display text-xl font-semibold text-white">
                    No story beats to preview yet
                  </p>
                  <p className="mt-2 max-w-md text-sm text-white/65">
                    Add shots in the Details tab to play them back as a timed animatic sequence.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className="mt-5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Go to story beats
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className="absolute inset-0 transition-colors duration-500"
                    style={{
                      background: `radial-gradient(circle at ${
                        30 + ((animaticIndex * 23) % 45)
                      }% 42%, ${idea.palette[animaticIndex % idea.palette.length] || '#2563EB'}55, #050811 72%)`,
                    }}
                  />
                  {/* Subtle action-safe cinema guide lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6%] border border-dashed border-white/15"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10">
                    <div className="flex items-center justify-between text-xs font-mono text-white/70">
                      <span>
                        SHOT {String(animaticIndex + 1).padStart(2, '0')} /{' '}
                        {String(beats.length).padStart(2, '0')}
                      </span>
                      <span>
                        {idea.aspectRatio} · {idea.frameRate} · {holdSeconds.toFixed(1)}s hold
                      </span>
                    </div>

                    <div className="mx-auto max-w-2xl text-center">
                      <p className="text-xs font-medium tracking-[0.2em] text-[#93C5FD] uppercase">
                        {idea.title}
                      </p>
                      <h3 className="mt-3 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                        {currentBeat?.title}
                      </h3>
                      {currentBeat?.note && (
                        <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/80">
                          {currentBeat.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex flex-1 gap-1.5">
                        {beats.map((b, idx) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setAnimaticIndex(idx)}
                            aria-label={`Jump to shot ${idx + 1}`}
                            className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                              idx === animaticIndex
                                ? 'bg-[#3B82F6]'
                                : idx < animaticIndex
                                ? 'bg-white/55'
                                : 'bg-white/20 hover:bg-white/35'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-white/65 shrink-0">
                        {currentBeat?.completed ? 'Boarded' : 'Draft beat'}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {beats.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 sm:px-7">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAnimaticIndex((prev) => (prev - 1 + beats.length) % beats.length)
                    }
                    aria-label="Previous shot"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnimaticPlaying((prev) => !prev)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    {animaticPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Play animatic</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnimaticIndex((prev) => (prev + 1) % beats.length)}
                    aria-label="Next shot"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs text-white/80">
                  <label className="flex items-center gap-2">
                    <span className="text-white/60">Hold</span>
                    <select
                      value={holdSeconds}
                      onChange={(e) => setHoldSeconds(Number(e.target.value))}
                      className="h-8 rounded-md border border-white/20 bg-[#0A1020] px-2 font-mono text-xs text-white cursor-pointer"
                    >
                      <option value={1.5}>1.5s</option>
                      <option value={2.5}>2.5s</option>
                      <option value={4}>4.0s</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loopAnimatic}
                      onChange={(e) => setLoopAnimatic(e.target.checked)}
                      className="accent-[#3B82F6]"
                    />
                    <span>Loop</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        ) : (
          <FrameArtwork
            src={idea.coverImage}
            alt={`Concept artwork for ${idea.title}`}
            title={idea.title}
            palette={idea.palette}
            motif={idea.frameMotif}
            aspectClass="aspect-[16/9]"
            className="w-full"
          />
        )}

        <div className="p-5 sm:p-8">
          {/* Header & Title */}
          <div className="flex flex-col gap-5 border-b border-[#E3E3DE] pb-7 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-1.5 text-xs text-[#6E6E69]">
                {idea.medium} · Posted {formatShortDate(idea.createdAt)}
              </p>
              <h2
                id="idea-detail-title"
                className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#141413] text-balance"
              >
                {idea.title}
              </h2>
              <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#52524E]">
                {idea.logline}
              </p>
            </div>

            <div className="shrink-0">
              <label
                htmlFor="detail-stage-select"
                className="mb-1.5 block text-xs font-medium text-[#6E6E69]"
              >
                Stage
              </label>
              <select
                id="detail-stage-select"
                value={idea.stage}
                onChange={(event) => onUpdateStage(idea.id, event.target.value as ProductionStage)}
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 pr-8 text-sm font-medium text-[#141413] focus:border-[#2563EB] cursor-pointer"
              >
                {ALL_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Technical Spec Row */}
          <dl className="grid grid-cols-2 gap-4 border-b border-[#E3E3DE] py-5 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-[#6E6E69]">Medium</dt>
              <dd className="mt-1 text-sm font-medium text-[#141413]">{idea.medium}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E69]">Target runtime</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#141413] tabular-nums">
                {idea.duration}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E69]">Frame rate</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#141413] tabular-nums">
                {idea.frameRate}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E69]">Aspect ratio</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#141413] tabular-nums">
                {idea.aspectRatio}
              </dd>
            </div>
          </dl>

          {/* Synopsis & Visual Direction */}
          <div className="grid grid-cols-1 gap-8 border-b border-[#E3E3DE] py-7 md:grid-cols-12">
            <div className="space-y-6 md:col-span-7">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Synopsis &amp; premise
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm sm:text-[15px] leading-relaxed text-[#52524E]">
                  {idea.synopsis.trim() ||
                    'No extended synopsis added yet. Click Edit to expand the story.'}
                </p>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Visual direction
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm sm:text-[15px] leading-relaxed text-[#52524E]">
                  {idea.visualDirection.trim() ||
                    'Add notes on lighting, line texture, animation timing, or camera style.'}
                </p>
              </div>
            </div>

            <div className="space-y-6 md:col-span-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Color script
                </h3>
                <p className="mt-1 text-xs text-[#6E6E69]">
                  Click any swatch to copy its hex value.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {idea.palette.map((hex, index) => (
                    <button
                      key={`${hex}-${index}`}
                      type="button"
                      onClick={() => handleCopyHex(hex)}
                      className="group flex items-center gap-2.5 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] p-2 text-left transition-colors hover:border-[#2563EB]/50 cursor-pointer"
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-md border border-black/10"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs text-[#141413] uppercase">
                        {copiedHex === hex ? 'Copied' : hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {idea.tags.length > 0 && (
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#141413]">
                    Keywords
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
                    {idea.tags.join('  ·  ')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Story Beats */}
          <div className="border-b border-[#E3E3DE] py-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-[#141413]">
                Story beats &amp; shot list
              </h3>
              <span className="text-xs text-[#6E6E69] tabular-nums">
                {completedCount} of {beats.length} boarded
              </span>
            </div>

            {beats.length === 0 ? (
              <p className="mb-4 text-sm text-[#6E6E69]">
                Break this animation down into key scenes or shots below.
              </p>
            ) : (
              <ol className="mb-5 divide-y divide-[#EFEFED] rounded-xl border border-[#E3E3DE]">
                {beats.map((beat, index) => (
                  <li key={beat.id} className="flex items-start gap-3 p-3.5 sm:px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleBeat(beat.id)}
                      aria-label={
                        beat.completed
                          ? `Mark "${beat.title}" incomplete`
                          : `Mark "${beat.title}" boarded`
                      }
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                        beat.completed
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#C7C7BF] bg-white hover:border-[#2563EB]'
                      }`}
                    >
                      {beat.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          beat.completed ? 'text-[#6E6E69] line-through' : 'text-[#141413]'
                        }`}
                      >
                        <span className="mr-2 font-mono text-xs text-[#6E6E69] tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {beat.title}
                      </p>
                      {beat.note && (
                        <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                          {beat.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveBeat(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move beat ${index + 1} up`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#6E6E69] hover:bg-[#EFEFED] hover:text-[#141413] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveBeat(index, 1)}
                        disabled={index === beats.length - 1}
                        aria-label={`Move beat ${index + 1} down`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#6E6E69] hover:bg-[#EFEFED] hover:text-[#141413] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveBeat(beat.id)}
                        aria-label={`Delete beat ${index + 1}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#6E6E69] hover:bg-[#DC2626]/10 hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            <form onSubmit={handleAddBeat} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input
                type="text"
                value={newBeatTitle}
                onChange={(event) => setNewBeatTitle(event.target.value)}
                placeholder="Add a beat or shot title..."
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white sm:col-span-5"
              />
              <input
                type="text"
                value={newBeatNote}
                onChange={(event) => setNewBeatNote(event.target.value)}
                placeholder="Camera move, lighting, or sound note (optional)"
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white sm:col-span-5"
              />
              <button
                type="submit"
                disabled={!newBeatTitle.trim()}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#141413] px-4 text-sm font-medium text-white transition-colors hover:bg-[#2E2E2B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed sm:col-span-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </form>
          </div>

          {/* Director & Feedback Notes */}
          <div className="border-b border-[#E3E3DE] py-7">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="font-display text-lg font-semibold text-[#141413]">
                Director &amp; feedback notes
              </h3>
              <span className="text-xs text-[#6E6E69] tabular-nums">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {notes.length > 0 && (
              <ul className="mb-4 space-y-3">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#EFEFED] bg-[#F7F7F5] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#6E6E69]">
                        <span className="font-medium text-[#141413]">{note.author}</span> ·{' '}
                        {formatShortDate(note.createdAt)}
                      </p>
                      <p className="mt-1 text-sm text-[#52524E] whitespace-pre-line">
                        {note.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(idea.id, note.id)}
                      aria-label="Delete note"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#6E6E69] hover:bg-[#DC2626]/10 hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleAddNoteSubmit}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
            >
              <input
                type="text"
                value={noteAuthor}
                onChange={(event) => setNoteAuthor(event.target.value)}
                placeholder="Author"
                aria-label="Note author"
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white sm:col-span-3"
              />
              <input
                type="text"
                value={noteText}
                onChange={(event) => setNoteText(event.target.value)}
                placeholder="Post a revision note, sound cue, or VFX idea..."
                aria-label="Feedback note"
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white sm:col-span-7"
              />
              <button
                type="submit"
                disabled={!noteText.trim()}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E3E3DE] bg-white px-4 text-sm font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed sm:col-span-2"
              >
                Post note
              </button>
            </form>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onDuplicate(idea)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5 text-[#52524E]" />
                <span>Duplicate</span>
              </button>
              <button
                type="button"
                onClick={() => onExportMarkdown(idea)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#52524E]" />
                <span>Export Markdown</span>
              </button>
            </div>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#DC2626]/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete idea</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#52524E]">Remove permanently?</span>
                <button
                  type="button"
                  onClick={() => onDelete(idea.id)}
                  className="rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#B91C1C] cursor-pointer"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-[#52524E] hover:bg-[#EFEFED] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
