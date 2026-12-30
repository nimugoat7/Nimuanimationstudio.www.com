import { useRef } from 'react';
import { ArrowRight, Download, Upload } from 'lucide-react';
import { ALL_MEDIUMS, AnimationIdea, AnimationMedium } from '../types/idea';
import { FrameArtwork } from './FrameArtwork';
import { IdeaCard } from './IdeaCard';

interface CollectionsViewProps {
  ideas: AnimationIdea[];
  onSelectIdea: (idea: AnimationIdea) => void;
  onToggleBookmark: (id: string) => void;
  onJumpToMedium: (medium: AnimationMedium) => void;
  onExportAll: () => void;
  onImportFile: (file: File) => void;
}

export function CollectionsView({
  ideas,
  onSelectIdea,
  onToggleBookmark,
  onJumpToMedium,
  onExportAll,
  onImportFile,
}: CollectionsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bookmarkedIdeas = ideas.filter((idea) => idea.bookmarked);

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 border-b border-[#E3E3DE] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#2563EB]">Curated shelves</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            Collections
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-[15px] text-[#52524E]">
            Revisit starred concepts, browse your slate by animation technique, and back up your entire studio notebook anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportAll}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3E3DE] bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#52524E]" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3E3DE] bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#52524E]" />
            <span>Import JSON</span>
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
        </div>
      </div>

      {/* Saved Bookmarks Section */}
      <div className="mb-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141413]">
            Saved favorites
          </h2>
          <span className="text-sm text-[#6E6E69] tabular-nums">
            {bookmarkedIdeas.length} {bookmarkedIdeas.length === 1 ? 'idea' : 'ideas'}
          </span>
        </div>

        {bookmarkedIdeas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D3D3CC] bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#141413]">No bookmarked ideas yet</p>
            <p className="mt-1 text-sm text-[#6E6E69]">
              Click the bookmark icon on any idea card to pin it to this shelf.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bookmarkedIdeas.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                onSelect={onSelectIdea}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>
        )}
      </div>

      {/* Browse by Medium */}
      <div>
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141413]">
            By technique
          </h2>
          <span className="text-sm text-[#6E6E69] tabular-nums">
            {ALL_MEDIUMS.length} mediums
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_MEDIUMS.map((medium) => {
            const matching = ideas.filter((idea) => idea.medium === medium);
            const cover = matching[0];
            return (
              <button
                key={medium}
                type="button"
                onClick={() => onJumpToMedium(medium)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3E3DE] bg-white text-left transition-colors hover:border-[#C7C7BF] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {cover ? (
                  <FrameArtwork
                    src={cover.coverImage}
                    alt={`${medium} collection cover`}
                    title={medium}
                    palette={cover.palette}
                    motif={cover.frameMotif}
                    aspectClass="aspect-[16/10]"
                    imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center bg-[#EFEFED] px-6 text-center">
                    <span className="text-sm text-[#6E6E69]">No entries yet</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141413] group-hover:text-[#2563EB] transition-colors">
                      {medium}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6E6E69] tabular-nums">
                      {matching.length} {matching.length === 1 ? 'concept' : 'concepts'}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#6E6E69] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#2563EB]" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
