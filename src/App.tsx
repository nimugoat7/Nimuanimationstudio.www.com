import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Bookmark,
  Calculator,
  Heart,
  LayoutGrid,
  List,
  Play,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_MEDIUMS,
  ALL_STAGES,
  ActiveView,
  AnimationIdea,
  AnimationMedium,
  BoardLayoutMode,
  IdeaNote,
  ProductionStage,
  SortOption,
  StoryBeat,
} from './types/idea';
import {
  formatShortDate,
  generateId,
  ideaToMarkdown,
  loadIdeas,
  resetToSeedIdeas,
  sanitizeImportedIdeas,
  saveIdeas,
  triggerFileDownload,
} from './utils/storage';
import { AboutView } from './components/AboutView';
import { CollectionsView } from './components/CollectionsView';
import { ContactView } from './components/ContactView';
import { FrameCalculatorModal } from './components/FrameCalculatorModal';
import { Header } from './components/Header';
import { Hero3DBackground } from './components/Hero3DBackground';
import { IdeaCard } from './components/IdeaCard';
import { IdeaComposerModal } from './components/IdeaComposerModal';
import { IdeaDetailModal } from './components/IdeaDetailModal';
import { IntroCinematic } from './components/IntroCinematic';
import { PipelineView } from './components/PipelineView';

export default function App() {
  const [ideas, setIdeas] = useState<AnimationIdea[]>(() => loadIdeas());
  const [activeView, setActiveView] = useState<ActiveView>('board');
  const [mediumFilter, setMediumFilter] = useState<AnimationMedium | 'All'>('All');
  const [stageFilter, setStageFilter] = useState<ProductionStage | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [layoutMode, setLayoutMode] = useState<BoardLayoutMode>('grid');

  // Show the fullscreen 3D VFX animated video ad intro on first visit (unless reduced motion)
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<AnimationIdea | null>(null);
  const [composerDefaultStage, setComposerDefaultStage] = useState<ProductionStage>(
    ProductionStage.Spark
  );
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const boardSectionRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    const result = saveIdeas(ideas);
    if (!result.ok && result.error) {
      notify(result.error);
    }
  }, [ideas, notify]);

  // Global keyboard shortcuts (N = new idea, / = focus search)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || composerOpen || selectedIdeaId || showIntro || calculatorOpen) return;

      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        setEditingIdea(null);
        setComposerDefaultStage(ProductionStage.Spark);
        setComposerOpen(true);
      } else if (event.key === '/') {
        event.preventDefault();
        setActiveView('board');
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [composerOpen, selectedIdeaId, showIntro, calculatorOpen]);

  const selectedIdea = useMemo(
    () => ideas.find((idea) => idea.id === selectedIdeaId) ?? null,
    [ideas, selectedIdeaId]
  );

  const filteredIdeas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = ideas.filter((idea) => {
      if (mediumFilter !== 'All' && idea.medium !== mediumFilter) return false;
      if (stageFilter !== 'All' && idea.stage !== stageFilter) return false;
      if (!query) return true;
      const haystack = [
        idea.title,
        idea.logline,
        idea.synopsis,
        idea.medium,
        idea.stage,
        ...idea.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'popular') {
        const diff = (b.likes ?? 0) - (a.likes ?? 0);
        if (diff !== 0) return diff;
      }
      if (sortBy === 'bookmarked') {
        if (a.bookmarked !== b.bookmarked) return a.bookmarked ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [ideas, mediumFilter, stageFilter, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const totalBeats = ideas.reduce((sum, idea) => sum + idea.beats.length, 0);
    const inStoryboardOrLater = ideas.filter(
      (idea) =>
        idea.stage === ProductionStage.Storyboard ||
        idea.stage === ProductionStage.Animatic ||
        idea.stage === ProductionStage.Production
    ).length;
    const bookmarkedCount = ideas.filter((idea) => idea.bookmarked).length;
    return {
      total: ideas.length,
      inProgress: inStoryboardOrLater,
      bookmarked: bookmarkedCount,
      beats: totalBeats,
    };
  }, [ideas]);

  const hasActiveFilter =
    mediumFilter !== 'All' || stageFilter !== 'All' || searchQuery.trim().length > 0;

  const handleOpenNewComposer = (stage: ProductionStage = ProductionStage.Spark) => {
    setEditingIdea(null);
    setComposerDefaultStage(stage);
    setComposerOpen(true);
  };

  const handleSaveIdea = (idea: AnimationIdea, isEditing: boolean) => {
    setIdeas((prev) => {
      if (isEditing) {
        return prev.map((existing) => (existing.id === idea.id ? idea : existing));
      }
      return [idea, ...prev];
    });
    setComposerOpen(false);
    setEditingIdea(null);
    setSelectedIdeaId(idea.id);
    notify(isEditing ? 'Changes saved' : `Published "${idea.title}"`);
  };

  const handleToggleBookmark = (id: string) => {
    setIdeas((prev) =>
      prev.map((idea) => (idea.id === id ? { ...idea, bookmarked: !idea.bookmarked } : idea))
    );
  };

  const handleLikeIdea = (id: string) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id ? { ...idea, likes: (idea.likes ?? 0) + 1 } : idea
      )
    );
  };

  const handleUpdateStage = (id: string, nextStage: ProductionStage) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? { ...idea, stage: nextStage, updatedAt: new Date().toISOString() }
          : idea
      )
    );
    notify(`Moved to ${nextStage}`);
  };

  const handleUpdateBeats = (id: string, beats: StoryBeat[]) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id ? { ...idea, beats, updatedAt: new Date().toISOString() } : idea
      )
    );
  };

  const handleAddNote = (id: string, note: IdeaNote) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? { ...idea, notes: [note, ...(idea.notes ?? [])], updatedAt: new Date().toISOString() }
          : idea
      )
    );
    notify('Note posted');
  };

  const handleDeleteNote = (id: string, noteId: string) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? { ...idea, notes: (idea.notes ?? []).filter((n) => n.id !== noteId) }
          : idea
      )
    );
  };

  const handleDuplicateIdea = (source: AnimationIdea) => {
    const now = new Date().toISOString();
    const copy: AnimationIdea = {
      ...source,
      id: generateId('idea'),
      title: `${source.title} (Copy)`,
      beats: source.beats.map((b) => ({ ...b, id: generateId('beat') })),
      notes: [],
      likes: 0,
      bookmarked: false,
      createdAt: now,
      updatedAt: now,
    };
    setIdeas((prev) => [copy, ...prev]);
    setSelectedIdeaId(copy.id);
    notify('Duplicated idea');
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter((idea) => idea.id !== id));
    setSelectedIdeaId(null);
    notify('Idea deleted');
  };

  const handleExportMarkdown = (idea: AnimationIdea) => {
    const slug = idea.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    triggerFileDownload(
      ideaToMarkdown(idea),
      `${slug || 'animation-idea'}.md`,
      'text/markdown;charset=utf-8'
    );
    notify('Downloaded Markdown note');
  };

  const handleExportAll = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      JSON.stringify(ideas, null, 2),
      `nimalane-animation-backup-${dateStamp}.json`,
      'application/json'
    );
    notify('Exported full JSON backup');
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const imported = sanitizeImportedIdeas(text);
      setIdeas((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const uniqueNew = imported.filter((item) => !existingIds.has(item.id));
        return [...uniqueNew, ...prev];
      });
      notify(`Imported ${imported.length} animation ${imported.length === 1 ? 'idea' : 'ideas'}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not import that file.');
    }
  };

  const handleResetSamples = () => {
    const restored = resetToSeedIdeas();
    setIdeas(restored);
    setMediumFilter('All');
    setStageFilter('All');
    setSearchQuery('');
    notify('Sample animation ideas restored');
  };

  const handleJumpToMedium = (medium: AnimationMedium) => {
    setMediumFilter(medium);
    setStageFilter('All');
    setSearchQuery('');
    setActiveView('board');
    window.setTimeout(() => {
      boardSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleScrollToBoard = () => {
    boardSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141413]">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenComposer={() => handleOpenNewComposer()}
      />

      <main className="flex-1">
        {activeView === 'board' && (
          <>
            {/* Cinematic 3D VFX Hero featuring Nimalane */}
            <section className="relative overflow-hidden bg-[#050811] text-white border-b border-[#1E293B]">
              {!showIntro && <Hero3DBackground />}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050811]/92 via-[#050811]/62 to-[#050811]/18"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050811] to-transparent"
              />

              <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-[#93C5FD]">
                    Nimalane · Pondicherry · Animation &amp; 3D VFX Studio
                  </p>
                  <h1 className="mt-3 font-display text-4xl font-bold leading-[1.04] tracking-tight text-white text-balance sm:text-5xl lg:text-[60px]">
                    Capture scenes before they fade.
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-[17px]">
                    Welcome to Nimalane&apos;s animation studio in Pondicherry. Post loglines, color scripts, timed animatic previews, and shot-by-shot beats with an interactive 3D VFX backdrop.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenNewComposer()}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Post an idea</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowIntro(true)}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/25 bg-[#0A1020]/85 px-5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-[#111C34] cursor-pointer"
                    >
                      <Play className="h-4 w-4" />
                      <span>Play 3D intro</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleScrollToBoard}
                      className="inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white/85 transition-colors hover:text-white cursor-pointer"
                    >
                      <span>Browse board</span>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Full-width quiet metrics strip below hero */}
                <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-7 sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-white/60">Posted ideas</dt>
                    <dd className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                      {stats.total}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/60">Storyboard or later</dt>
                    <dd className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                      {stats.inProgress}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/60">Story beats mapped</dt>
                    <dd className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                      {stats.beats}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/60">Direct contact</dt>
                    <dd className="mt-1 font-mono text-xl sm:text-2xl font-medium tracking-tight text-white tabular-nums">
                      <a href="tel:730585938" className="hover:text-[#93C5FD] transition-colors">
                        730585938
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Filterable Board Section */}
            <section
              ref={boardSectionRef}
              aria-label="Animation ideas board"
              className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
            >
              <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                {/* Interactive medium segmented filter tabs */}
                <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EFEFED] p-1">
                  {(['All', ...ALL_MEDIUMS] as const).map((medium) => {
                    const isActive = mediumFilter === medium;
                    return (
                      <button
                        key={medium}
                        type="button"
                        onClick={() => setMediumFilter(medium)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-white text-[#141413] shadow-sm'
                            : 'text-[#52524E] hover:text-[#141413]'
                        }`}
                      >
                        {medium}
                      </button>
                    );
                  })}
                </div>

                {/* Search, stage filter, sort, frame calc & layout toggle */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[160px] sm:w-48 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E69]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search ideas..."
                      aria-label="Search animation ideas"
                      className="h-9 w-full rounded-lg border border-[#E3E3DE] bg-white pl-9 pr-8 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6E6E69] hover:text-[#141413] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    value={stageFilter}
                    onChange={(event) =>
                      setStageFilter(event.target.value as ProductionStage | 'All')
                    }
                    aria-label="Filter by stage"
                    className="h-9 rounded-lg border border-[#E3E3DE] bg-white px-3 text-xs font-medium text-[#141413] focus:border-[#2563EB] cursor-pointer"
                  >
                    <option value="All">All stages</option>
                    {ALL_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>

                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value as SortOption)}
                    aria-label="Sort ideas"
                    className="h-9 rounded-lg border border-[#E3E3DE] bg-white px-3 text-xs font-medium text-[#141413] focus:border-[#2563EB] cursor-pointer"
                  >
                    <option value="newest">Newest</option>
                    <option value="popular">Most liked</option>
                    <option value="bookmarked">Saved first</option>
                    <option value="title">Title A–Z</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setCalculatorOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E3E3DE] bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-[#EFEFED] whitespace-nowrap cursor-pointer"
                  >
                    <Calculator className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>Frame calc</span>
                  </button>

                  <div className="flex items-center gap-0.5 rounded-lg border border-[#E3E3DE] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setLayoutMode('grid')}
                      aria-label="Grid view"
                      aria-pressed={layoutMode === 'grid'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        layoutMode === 'grid'
                          ? 'bg-[#EFEFED] text-[#141413]'
                          : 'text-[#6E6E69] hover:text-[#141413]'
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayoutMode('list')}
                      aria-label="List view"
                      aria-pressed={layoutMode === 'list'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        layoutMode === 'list'
                          ? 'bg-[#EFEFED] text-[#141413]'
                          : 'text-[#6E6E69] hover:text-[#141413]'
                      }`}
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {hasActiveFilter && (
                <div className="mb-5 flex items-center justify-between text-xs text-[#6E6E69]">
                  <p className="tabular-nums">
                    Showing {filteredIdeas.length} of {ideas.length}{' '}
                    {ideas.length === 1 ? 'idea' : 'ideas'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMediumFilter('All');
                      setStageFilter('All');
                      setSearchQuery('');
                    }}
                    className="font-medium text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              )}

              {filteredIdeas.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D3D3CC] bg-white px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    {ideas.length === 0 ? 'Your board is empty' : 'No matching ideas found'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6E69]">
                    {ideas.length === 0
                      ? 'Start by posting a rough logline, visual reference, or scene beat.'
                      : 'Try another keyword or clear your active medium and stage filters.'}
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-3">
                    {hasActiveFilter ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMediumFilter('All');
                          setStageFilter('All');
                          setSearchQuery('');
                        }}
                        className="rounded-lg border border-[#E3E3DE] bg-white px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
                      >
                        Clear filters
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleOpenNewComposer()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Post new idea</span>
                    </button>
                  </div>
                </div>
              ) : layoutMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredIdeas.map((idea, index) => (
                    <IdeaCard
                      key={idea.id}
                      idea={idea}
                      featured={!hasActiveFilter && index === 0 && filteredIdeas.length >= 2}
                      onSelect={(item) => setSelectedIdeaId(item.id)}
                      onToggleBookmark={handleToggleBookmark}
                      onLike={handleLikeIdea}
                    />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#E3E3DE] bg-white">
                  <table className="w-full min-w-[740px] text-left text-sm">
                    <thead className="border-b border-[#E3E3DE] bg-[#F7F7F5] text-xs font-medium text-[#6E6E69]">
                      <tr>
                        <th className="px-5 py-3">Title</th>
                        <th className="px-4 py-3">Medium</th>
                        <th className="px-4 py-3">Stage</th>
                        <th className="px-4 py-3">Runtime</th>
                        <th className="px-4 py-3">Rate</th>
                        <th className="px-4 py-3">Beats</th>
                        <th className="px-4 py-3">Posted</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEFED]">
                      {filteredIdeas.map((idea) => {
                        const likes = idea.likes ?? 0;
                        return (
                          <tr
                            key={idea.id}
                            className="transition-colors hover:bg-[#F7F7F5]/70"
                          >
                            <td className="px-5 py-3.5">
                              <button
                                type="button"
                                onClick={() => setSelectedIdeaId(idea.id)}
                                className="font-display font-semibold text-[#141413] hover:text-[#2563EB] text-left cursor-pointer"
                              >
                                {idea.title}
                              </button>
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#2563EB]">
                              {idea.medium}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#141413]">{idea.stage}</td>
                            <td className="px-4 py-3.5 font-mono text-xs text-[#52524E] tabular-nums">
                              {idea.duration}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-[#52524E] tabular-nums">
                              {idea.frameRate}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-[#52524E] tabular-nums">
                              {idea.beats.filter((b) => b.completed).length}/{idea.beats.length}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#6E6E69] whitespace-nowrap">
                              {formatShortDate(idea.createdAt)}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleLikeIdea(idea.id)}
                                  aria-label={`Applaud ${idea.title}`}
                                  className="inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-[#52524E] hover:bg-[#EFEFED] hover:text-[#2563EB] cursor-pointer"
                                >
                                  <Heart
                                    className="h-3.5 w-3.5"
                                    fill={likes > 0 ? 'currentColor' : 'none'}
                                  />
                                  <span className="tabular-nums">{likes}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleBookmark(idea.id)}
                                  aria-label={`Bookmark ${idea.title}`}
                                  className={`inline-flex h-8 w-8 items-center justify-center rounded cursor-pointer ${
                                    idea.bookmarked
                                      ? 'text-[#2563EB] bg-[#2563EB]/10'
                                      : 'text-[#6E6E69] hover:bg-[#EFEFED]'
                                  }`}
                                >
                                  <Bookmark
                                    className="h-3.5 w-3.5"
                                    fill={idea.bookmarked ? 'currentColor' : 'none'}
                                  />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'collections' && (
          <CollectionsView
            ideas={ideas}
            onSelectIdea={(item) => setSelectedIdeaId(item.id)}
            onToggleBookmark={handleToggleBookmark}
            onJumpToMedium={handleJumpToMedium}
            onExportAll={handleExportAll}
            onImportFile={handleImportFile}
          />
        )}

        {activeView === 'pipeline' && (
          <PipelineView
            ideas={ideas}
            onSelectIdea={(item) => setSelectedIdeaId(item.id)}
            onMoveStage={handleUpdateStage}
            onOpenComposerWithStage={(stage) => handleOpenNewComposer(stage)}
          />
        )}

        {activeView === 'contact' && (
          <ContactView
            onNotify={notify}
            onReplayIntro={() => setShowIntro(true)}
          />
        )}

        {activeView === 'about' && (
          <AboutView
            ideaCount={stats.total}
            beatCount={stats.beats}
            onExportAll={handleExportAll}
            onImportFile={handleImportFile}
            onResetSamples={handleResetSamples}
          />
        )}
      </main>

      <footer className="mt-auto border-t border-[#E3E3DE] bg-[#F7F7F5]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-4 py-7 text-xs text-[#6E6E69] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            Nimalane Studio · Pondicherry, India ·{' '}
            <a href="tel:730585938" className="font-mono text-[#141413] hover:text-[#2563EB] tabular-nums">
              730585938
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setCalculatorOpen(true)}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Frame calculator
            </button>
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Play 3D intro
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={handleExportAll}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Export JSON
            </button>
          </div>
        </div>
      </footer>

      {/* Fullscreen Animated 3D VFX Intro Video Ad */}
      {showIntro && <IntroCinematic onComplete={() => setShowIntro(false)} />}

      {/* Frame & Aspect Ratio Calculator Modal */}
      {calculatorOpen && <FrameCalculatorModal onClose={() => setCalculatorOpen(false)} />}

      {/* Idea Detail Reader Modal */}
      {selectedIdea && !composerOpen && (
        <IdeaDetailModal
          idea={selectedIdea}
          onClose={() => setSelectedIdeaId(null)}
          onEdit={(item) => {
            setEditingIdea(item);
            setComposerOpen(true);
          }}
          onDelete={handleDeleteIdea}
          onDuplicate={handleDuplicateIdea}
          onToggleBookmark={handleToggleBookmark}
          onLike={handleLikeIdea}
          onUpdateStage={handleUpdateStage}
          onUpdateBeats={handleUpdateBeats}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onExportMarkdown={handleExportMarkdown}
          onNotify={notify}
        />
      )}

      {/* Create / Edit Composer Modal */}
      {composerOpen && (
        <IdeaComposerModal
          initialIdea={editingIdea}
          defaultStage={composerDefaultStage}
          onClose={() => {
            setComposerOpen(false);
            setEditingIdea(null);
          }}
          onSave={handleSaveIdea}
        />
      )}

      {/* Transient Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[110] rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
