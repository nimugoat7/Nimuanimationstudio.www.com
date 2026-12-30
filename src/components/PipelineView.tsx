import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { ALL_STAGES, AnimationIdea, ProductionStage } from '../types/idea';

interface PipelineViewProps {
  ideas: AnimationIdea[];
  onSelectIdea: (idea: AnimationIdea) => void;
  onMoveStage: (ideaId: string, nextStage: ProductionStage) => void;
  onOpenComposerWithStage: (stage: ProductionStage) => void;
}

export function PipelineView({
  ideas,
  onSelectIdea,
  onMoveStage,
  onOpenComposerWithStage,
}: PipelineViewProps) {
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#2563EB]">Production stages</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            Idea pipeline
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-[15px] text-[#52524E]">
            Move concepts forward as they grow from an initial spark into a treatment, storyboard, animatic, and active production.
          </p>
        </div>
        <p className="text-sm text-[#6E6E69] tabular-nums shrink-0">
          {ideas.length} total {ideas.length === 1 ? 'idea' : 'ideas'}
        </p>
      </div>

      <div className="overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1040px] grid-cols-5 gap-4">
          {ALL_STAGES.map((stage, stageIdx) => {
            const stageIdeas = ideas.filter((idea) => idea.stage === stage);
            const prevStage = stageIdx > 0 ? ALL_STAGES[stageIdx - 1] : null;
            const nextStage = stageIdx < ALL_STAGES.length - 1 ? ALL_STAGES[stageIdx + 1] : null;

            return (
              <div
                key={stage}
                className="flex min-h-[420px] flex-col rounded-2xl border border-[#E3E3DE] bg-[#EFEFED]/70 p-3.5"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-baseline gap-2">
                    <h2 className="font-display text-sm font-semibold text-[#141413]">
                      {stage}
                    </h2>
                    <span className="font-mono text-xs text-[#6E6E69] tabular-nums">
                      {stageIdeas.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenComposerWithStage(stage)}
                    aria-label={`Add new idea in ${stage}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#52524E] transition-colors hover:bg-white hover:text-[#2563EB] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {stageIdeas.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D3D3CC] px-4 py-8 text-center">
                      <p className="text-xs text-[#6E6E69]">No ideas in {stage}</p>
                      <button
                        type="button"
                        onClick={() => onOpenComposerWithStage(stage)}
                        className="mt-2 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Add one here
                      </button>
                    </div>
                  ) : (
                    stageIdeas.map((idea) => {
                      const doneCount = idea.beats.filter((b) => b.completed).length;
                      return (
                        <article
                          key={idea.id}
                          className="flex flex-col rounded-xl border border-[#E3E3DE] bg-white p-3.5 transition-colors hover:border-[#C7C7BF]"
                        >
                          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] text-[#6E6E69]">
                            <span className="font-medium text-[#2563EB] truncate">{idea.medium}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums shrink-0">{idea.duration}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectIdea(idea)}
                            className="text-left font-display text-sm font-semibold leading-snug text-[#141413] transition-colors hover:text-[#2563EB] cursor-pointer"
                          >
                            {idea.title}
                          </button>

                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#52524E]">
                            {idea.logline}
                          </p>

                          <div className="mt-3 flex items-center justify-between border-t border-[#F0F0EC] pt-2.5">
                            <span className="text-[11px] text-[#6E6E69] tabular-nums">
                              {idea.beats.length > 0 ? `${doneCount}/${idea.beats.length} beats` : 'No beats yet'}
                            </span>

                            <div className="flex items-center gap-1">
                              {prevStage && (
                                <button
                                  type="button"
                                  onClick={() => onMoveStage(idea.id, prevStage)}
                                  title={`Move back to ${prevStage}`}
                                  aria-label={`Move ${idea.title} back to ${prevStage}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#52524E] transition-colors hover:bg-[#EFEFED] hover:text-[#141413] cursor-pointer"
                                >
                                  <ArrowLeft className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => onMoveStage(idea.id, nextStage)}
                                  title={`Advance to ${nextStage}`}
                                  aria-label={`Advance ${idea.title} to ${nextStage}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#52524E] transition-colors hover:bg-[#2563EB]/10 hover:text-[#2563EB] cursor-pointer"
                                >
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
