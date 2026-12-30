import { Bookmark, Heart } from 'lucide-react';
import { AnimationIdea } from '../types/idea';
import { formatShortDate } from '../utils/storage';
import { FrameArtwork } from './FrameArtwork';

interface IdeaCardProps {
  idea: AnimationIdea;
  featured?: boolean;
  onSelect: (idea: AnimationIdea) => void;
  onToggleBookmark: (id: string) => void;
  onLike?: (id: string) => void;
}

export function IdeaCard({
  idea,
  featured = false,
  onSelect,
  onToggleBookmark,
  onLike,
}: IdeaCardProps) {
  const completedBeats = idea.beats.filter((b) => b.completed).length;
  const likes = idea.likes ?? 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E3E3DE] bg-white transition-colors duration-200 hover:border-[#C7C7BF] ${
        featured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(idea)}
        className={`relative block w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
          featured ? 'lg:col-span-7' : ''
        }`}
        aria-label={`Open idea: ${idea.title}`}
      >
        <FrameArtwork
          src={idea.coverImage}
          alt={`Concept artwork for ${idea.title}`}
          title={idea.title}
          palette={idea.palette}
          motif={idea.frameMotif}
          aspectClass={featured ? 'aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[320px]' : 'aspect-[4/3]'}
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </button>

      <div
        className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          featured ? 'lg:col-span-5 lg:p-7' : ''
        }`}
      >
        <div>
          {/* Clean unboxed metadata row */}
          <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6E69]">
            <span className="font-medium text-[#2563EB]">{idea.medium}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{idea.frameRate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{idea.duration}</span>
          </div>

          <h3
            className={`font-display font-semibold tracking-tight text-[#141413] text-balance ${
              featured ? 'text-2xl sm:text-[28px] leading-tight' : 'text-xl leading-snug'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect(idea)}
              className="text-left transition-colors hover:text-[#2563EB] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
            >
              {idea.title}
            </button>
          </h3>

          <p
            className={`mt-2.5 text-sm leading-relaxed text-[#52524E] ${
              featured ? 'line-clamp-4 sm:text-[15px]' : 'line-clamp-3'
            }`}
          >
            {idea.logline}
          </p>

          {featured && idea.tags.length > 0 && (
            <p className="mt-4 text-xs text-[#6E6E69]">
              {idea.tags.slice(0, 4).join('  ·  ')}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EFEFED] pt-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52524E]">
            <span className="font-medium text-[#141413]">{idea.stage}</span>
            {idea.beats.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#9E9E97]">·</span>
                <span className="tabular-nums text-[#6E6E69]">
                  {completedBeats}/{idea.beats.length} beats
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-[#9E9E97] hidden sm:inline">·</span>
            <span className="text-[#6E6E69] hidden sm:inline">{formatShortDate(idea.createdAt)}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onLike && (
              <button
                type="button"
                onClick={() => onLike(idea.id)}
                aria-label={`Applaud ${idea.title} (${likes})`}
                className={`inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs transition-colors cursor-pointer ${
                  likes > 0
                    ? 'text-[#2563EB] hover:bg-[#2563EB]/10'
                    : 'text-[#6E6E69] hover:text-[#141413] hover:bg-[#EFEFED]'
                }`}
              >
                <Heart className="h-3.5 w-3.5" fill={likes > 0 ? 'currentColor' : 'none'} />
                {likes > 0 && <span className="tabular-nums">{likes}</span>}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleBookmark(idea.id)}
              aria-label={idea.bookmarked ? `Remove bookmark for ${idea.title}` : `Bookmark ${idea.title}`}
              aria-pressed={idea.bookmarked}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 ${
                idea.bookmarked
                  ? 'text-[#2563EB] bg-[#2563EB]/10 hover:bg-[#2563EB]/15'
                  : 'text-[#6E6E69] hover:text-[#141413] hover:bg-[#EFEFED]'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={idea.bookmarked ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
