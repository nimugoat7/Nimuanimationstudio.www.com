import { FormEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import {
  ALL_MEDIUMS,
  ALL_STAGES,
  ASPECT_RATIOS,
  AnimationIdea,
  AnimationMedium,
  AspectRatio,
  FRAME_MOTIFS,
  FRAME_RATES,
  FrameMotif,
  FrameRate,
  PALETTE_PRESETS,
  ProductionStage,
  StoryBeat,
} from '../types/idea';
import { compressImageFile, generateId } from '../utils/storage';
import { FrameArtwork } from './FrameArtwork';

interface IdeaComposerModalProps {
  initialIdea?: AnimationIdea | null;
  defaultStage?: ProductionStage;
  onClose: () => void;
  onSave: (idea: AnimationIdea, isEditing: boolean) => void;
}

export function IdeaComposerModal({
  initialIdea,
  defaultStage = ProductionStage.Spark,
  onClose,
  onSave,
}: IdeaComposerModalProps) {
  const isEditing = Boolean(initialIdea);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialIdea?.title ?? '');
  const [logline, setLogline] = useState(initialIdea?.logline ?? '');
  const [synopsis, setSynopsis] = useState(initialIdea?.synopsis ?? '');
  const [visualDirection, setVisualDirection] = useState(initialIdea?.visualDirection ?? '');
  const [medium, setMedium] = useState<AnimationMedium>(
    initialIdea?.medium ?? AnimationMedium.HandDrawn2D
  );
  const [stage, setStage] = useState<ProductionStage>(initialIdea?.stage ?? defaultStage);
  const [duration, setDuration] = useState(initialIdea?.duration ?? '03:00');
  const [frameRate, setFrameRate] = useState<FrameRate>(initialIdea?.frameRate ?? '24 fps');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(initialIdea?.aspectRatio ?? '16:9');
  const [tagsInput, setTagsInput] = useState(initialIdea?.tags.join(', ') ?? '');
  const [palette, setPalette] = useState<string[]>(
    initialIdea?.palette ?? PALETTE_PRESETS[0].colors
  );
  const [frameMotif, setFrameMotif] = useState<FrameMotif>(initialIdea?.frameMotif ?? 'horizon');
  const [coverImage, setCoverImage] = useState<string | undefined>(initialIdea?.coverImage);
  const [beats, setBeats] = useState<StoryBeat[]>(initialIdea?.beats ?? []);
  const [draftBeatTitle, setDraftBeatTitle] = useState('');
  const [draftBeatNote, setDraftBeatNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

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

  const handleImageUpload = async (file: File) => {
    setError(null);
    setUploadingImage(true);
    try {
      const compressed = await compressImageFile(file);
      setCoverImage(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image file.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddBeat = () => {
    const trimmed = draftBeatTitle.trim();
    if (!trimmed) return;
    setBeats((prev) => [
      ...prev,
      {
        id: generateId('beat'),
        title: trimmed,
        note: draftBeatNote.trim(),
        completed: false,
      },
    ]);
    setDraftBeatTitle('');
    setDraftBeatNote('');
  };

  const handleColorChange = (index: number, value: string) => {
    setPalette((prev) => prev.map((c, i) => (i === index ? value : c)));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanLogline = logline.trim();
    if (!cleanTitle) {
      setError('Give your animation idea a title before posting.');
      return;
    }
    if (!cleanLogline) {
      setError('Add a short logline summarizing the concept.');
      return;
    }

    const now = new Date().toISOString();
    const parsedTags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 10);

    const finalBeats = [...beats];
    if (draftBeatTitle.trim()) {
      finalBeats.push({
        id: generateId('beat'),
        title: draftBeatTitle.trim(),
        note: draftBeatNote.trim(),
        completed: false,
      });
    }

    const idea: AnimationIdea = {
      id: initialIdea?.id ?? generateId('idea'),
      title: cleanTitle,
      logline: cleanLogline,
      synopsis: synopsis.trim(),
      visualDirection: visualDirection.trim(),
      medium,
      stage,
      duration: duration.trim() || '02:00',
      frameRate,
      aspectRatio,
      tags: parsedTags,
      palette,
      coverImage,
      frameMotif,
      beats: finalBeats,
      bookmarked: initialIdea?.bookmarked ?? false,
      createdAt: initialIdea?.createdAt ?? now,
      updatedAt: now,
    };

    onSave(idea, isEditing);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#141413]/55 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="relative my-4 w-full max-w-[780px] overflow-hidden rounded-2xl border border-[#E3E3DE] bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E3E3DE] bg-white/95 px-5 py-4 backdrop-blur-sm sm:px-7">
          <h2 id="composer-modal-title" className="font-display text-xl font-bold text-[#141413]">
            {isEditing ? 'Edit animation idea' : 'Post an animation idea'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#52524E] transition-colors hover:bg-[#EFEFED] hover:text-[#141413] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          {/* Core Identity */}
          <div className="space-y-4">
            <div>
              <label htmlFor="idea-title" className="block text-sm font-medium text-[#141413]">
                Title
              </label>
              <input
                id="idea-title"
                type="text"
                autoFocus
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g., Lanterns Over Saltwater"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3.5 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="idea-logline" className="block text-sm font-medium text-[#141413]">
                Logline
              </label>
              <textarea
                id="idea-logline"
                rows={2}
                value={logline}
                onChange={(event) => {
                  setLogline(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="One or two sentences that capture the heart and hook of the animation."
                className="mt-1.5 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="idea-medium" className="block text-xs font-medium text-[#52524E]">
                Medium
              </label>
              <select
                id="idea-medium"
                value={medium}
                onChange={(event) => setMedium(event.target.value as AnimationMedium)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
              >
                {ALL_MEDIUMS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="idea-stage" className="block text-xs font-medium text-[#52524E]">
                Stage
              </label>
              <select
                id="idea-stage"
                value={stage}
                onChange={(event) => setStage(event.target.value as ProductionStage)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
              >
                {ALL_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="idea-duration" className="block text-xs font-medium text-[#52524E]">
                Target runtime
              </label>
              <input
                id="idea-duration"
                type="text"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="03:30"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 font-mono text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="idea-fps" className="block text-xs font-medium text-[#52524E]">
                Frame rate
              </label>
              <select
                id="idea-fps"
                value={frameRate}
                onChange={(event) => setFrameRate(event.target.value as FrameRate)}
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
              <label htmlFor="idea-aspect" className="block text-xs font-medium text-[#52524E]">
                Aspect ratio
              </label>
              <select
                id="idea-aspect"
                value={aspectRatio}
                onChange={(event) => setAspectRatio(event.target.value as AspectRatio)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 font-mono text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
              >
                {ASPECT_RATIOS.map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="idea-tags" className="block text-xs font-medium text-[#52524E]">
                Keywords (comma-separated)
              </label>
              <input
                id="idea-tags"
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="Quiet, Short Film, Ink"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          {/* Cover Artwork / Studio Frame Preview */}
          <div className="grid grid-cols-1 gap-5 rounded-xl border border-[#E3E3DE] bg-[#F7F7F5] p-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <FrameArtwork
                src={coverImage}
                alt="Preview frame for animation idea"
                title={title.trim() || 'Untitled animation frame'}
                palette={palette}
                motif={frameMotif}
                aspectClass="aspect-[4/3]"
                className="rounded-lg border border-black/5"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 sm:col-span-7">
              <div>
                <p className="text-sm font-medium text-[#141413]">Reference frame</p>
                <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                  Upload a sketch, still, or mood frame from your device, or pick a geometric palette frame until artwork is ready.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-3 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>{uploadingImage ? 'Loading image...' : coverImage ? 'Replace image' : 'Upload image'}</span>
                  </button>
                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage(undefined)}
                      className="rounded-lg px-2.5 py-2 text-xs font-medium text-[#6E6E69] hover:text-[#141413] cursor-pointer"
                    >
                      Use graphic frame
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        void handleImageUpload(file);
                        event.target.value = '';
                      }
                    }}
                  />
                </div>
              </div>

              {!coverImage && (
                <div>
                  <p className="mb-1.5 text-xs font-medium text-[#52524E]">Frame motif</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FRAME_MOTIFS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFrameMotif(item.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          frameMotif === item.id
                            ? 'bg-[#141413] text-white'
                            : 'bg-white text-[#52524E] border border-[#E3E3DE] hover:text-[#141413]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Color Script */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-[#141413]">Color script</label>
              <div className="flex flex-wrap gap-1.5">
                {PALETTE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setPalette(preset.colors)}
                    className="rounded-md border border-[#E3E3DE] bg-white px-2.5 py-1 text-xs text-[#52524E] transition-colors hover:border-[#2563EB] hover:text-[#141413] cursor-pointer"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {palette.map((color, index) => (
                <label
                  key={index}
                  className="flex items-center gap-2 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] p-2 cursor-pointer"
                >
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => handleColorChange(index, event.target.value)}
                    className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                    aria-label={`Color script swatch ${index + 1}`}
                  />
                  <span className="font-mono text-xs text-[#141413] uppercase">{color}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Treatment & Visual Direction */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="idea-synopsis" className="block text-sm font-medium text-[#141413]">
                Synopsis &amp; story notes
              </label>
              <textarea
                id="idea-synopsis"
                rows={4}
                value={synopsis}
                onChange={(event) => setSynopsis(event.target.value)}
                placeholder="Outline the arc, ending image, or character dynamic..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="idea-direction" className="block text-sm font-medium text-[#141413]">
                Visual direction
              </label>
              <textarea
                id="idea-direction"
                rows={4}
                value={visualDirection}
                onChange={(event) => setVisualDirection(event.target.value)}
                placeholder="Describe line quality, lighting mood, camera pacing, or sound..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          {/* Initial Story Beats */}
          <div>
            <p className="text-sm font-medium text-[#141413]">Story beats (optional)</p>
            {beats.length > 0 && (
              <ul className="mt-2.5 divide-y divide-[#EFEFED] rounded-lg border border-[#E3E3DE]">
                {beats.map((beat, index) => (
                  <li key={beat.id} className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#141413]">
                        <span className="mr-2 font-mono text-xs text-[#6E6E69] tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {beat.title}
                      </p>
                      {beat.note && <p className="mt-0.5 text-xs text-[#52524E]">{beat.note}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setBeats((prev) => prev.filter((b) => b.id !== beat.id))}
                      aria-label={`Remove beat ${index + 1}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#6E6E69] hover:bg-[#DC2626]/10 hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={draftBeatTitle}
                onChange={(event) => setDraftBeatTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddBeat();
                  }
                }}
                placeholder="Shot or beat title"
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white sm:col-span-5"
              />
              <input
                type="text"
                value={draftBeatNote}
                onChange={(event) => setDraftBeatNote(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddBeat();
                  }
                }}
                placeholder="Short note (optional)"
                className="h-10 rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white sm:col-span-5"
              />
              <button
                type="button"
                onClick={handleAddBeat}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-[#E3E3DE] bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] cursor-pointer sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add beat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky submit footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-[#E3E3DE] bg-[#F7F7F5]/95 px-5 py-4 backdrop-blur-sm sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#52524E] transition-colors hover:bg-[#EFEFED] hover:text-[#141413] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            {isEditing ? 'Save changes' : 'Publish idea'}
          </button>
        </div>
      </form>
    </div>
  );
}
