import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Moon,
  RotateCcw,
  X,
} from 'lucide-react';
import type {
  EngagementMap,
  IslamicResource,
  IslamicSpotlightSlide,
} from '../types';
import { KatexFormula, RichArticleContent } from './MathText';
import { CommentPanel, EngagementBar } from './EngagementBar';

interface IslamicSectionProps {
  resources: IslamicResource[];
  spotlightSlides: IslamicSpotlightSlide[];
  engagement: EngagementMap;
  onLike: (targetId: string) => void | Promise<void>;
  onAddComment: (
    targetId: string,
    text: string,
    author: string
  ) => Promise<'admin-trigger' | 'posted'>;
  onFaithDiscoveryInteract: () => void;
  isAdmin?: boolean;
  onDeleteComment?: (targetId: string, commentId: string) => void | Promise<void>;
}

const KINDS: Array<'All' | IslamicResource['kind']> = [
  'All',
  'Supplication (Dua)',
  'Quranic Reflection',
  'Golden Age Pioneer',
];

const DHIKR_PHRASES = [
  { arabic: 'سُبْحَانَ اللَّهِ', label: 'SubhanAllah', meaning: 'Glory be to Allah' },
  { arabic: 'الْحَمْدُ لِلَّهِ', label: 'Alhamdulillah', meaning: 'All praise is due to Allah' },
  { arabic: 'اللَّهُ أَكْبَرُ', label: 'Allahu Akbar', meaning: 'Allah is the Greatest' },
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', label: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah' },
];

const IslamicSection: React.FC<IslamicSectionProps> = ({
  resources,
  spotlightSlides,
  engagement,
  onLike,
  onAddComment,
  onFaithDiscoveryInteract,
  isAdmin = false,
  onDeleteComment,
}) => {
  const [filter, setFilter] = useState<'All' | IslamicResource['kind']>('All');
  const [dhikrIndex, setDhikrIndex] = useState(0);
  const [count, setCount] = useState(0);

  // Spotlight Slideshow State (5 slides total: Faith & Math + 4 more)
  const [slideIdx, setSlideIdx] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  const [selectedSpotlight, setSelectedSpotlight] =
    useState<IslamicSpotlightSlide | null>(null);
  const [inlineSpotlightCommentsOpen, setInlineSpotlightCommentsOpen] =
    useState(false);
  const [openCardComments, setOpenCardComments] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (
      slidePaused ||
      selectedSpotlight ||
      inlineSpotlightCommentsOpen ||
      spotlightSlides.length <= 1
    ) {
      return;
    }
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % spotlightSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slidePaused, selectedSpotlight, inlineSpotlightCommentsOpen, spotlightSlides.length]);

  useEffect(() => {
    if (!selectedSpotlight) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSpotlight(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedSpotlight]);

  const hijriDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return 'Hijri Calendar';
    }
  }, []);

  const visibleResources = useMemo(() => {
    if (filter === 'All') return resources;
    return resources.filter((r) => r.kind === filter);
  }, [resources, filter]);

  const currentSlide = spotlightSlides[slideIdx] ?? spotlightSlides[0];
  const currentSpotlightTargetId = currentSlide ? `islamic:${currentSlide.id}` : '';
  const currentDhikr = DHIKR_PHRASES[dhikrIndex];
  const cycleProgress = count % 33;

  const openSpotlightSlide = (slide: IslamicSpotlightSlide) => {
    if (slide.isFaithDiscoveryTrigger) {
      onFaithDiscoveryInteract();
    }
    setSelectedSpotlight(slide);
  };

  return (
    <section id="islamic" className="border-b border-white/10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-400">
              Faith, Reflections &amp; Heritage · {hijriDate}
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Islamic Corner
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
              Daily supplications, Qur’anic reflections on creation and learning, and interactive slides celebrating Islamic Golden Age scholars.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter Islamic resources"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0D1422] p-1"
          >
            {KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={filter === kind}
                onClick={() => setFilter(kind)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === kind
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Islamic Corner 5-Slide Spotlight + Digital Tasbih Counter */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3 items-start">
          {currentSlide && (
            <div
              onMouseEnter={() => setSlidePaused(true)}
              onMouseLeave={() => setSlidePaused(false)}
              className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0A131E] p-6 lg:col-span-2"
            >
              <div
                onClick={() => openSpotlightSlide(currentSlide)}
                className="group cursor-pointer"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <img
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    referrerPolicy="no-referrer"
                    className="h-48 w-full sm:w-56 shrink-0 rounded-xl object-cover border border-white/10 transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-emerald-300">
                      <span className="inline-flex items-center gap-2">
                        <Compass className="h-4 w-4 shrink-0" />
                        <span>{currentSlide.kicker}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        {slideIdx + 1} / {spotlightSlides.length}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {currentSlide.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {currentSlide.summary}
                    </p>

                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 group-hover:text-blue-300 transition-colors">
                      <span>Read Full Spotlight</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide Controls + Like & Comment Bar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <EngagementBar
                  targetId={currentSpotlightTargetId}
                  entry={engagement[currentSpotlightTargetId]}
                  onLike={(id) => {
                    if (currentSlide.isFaithDiscoveryTrigger) {
                      onFaithDiscoveryInteract();
                    }
                    return onLike(id);
                  }}
                  onToggleComments={() => {
                    if (currentSlide.isFaithDiscoveryTrigger) {
                      onFaithDiscoveryInteract();
                    }
                    setInlineSpotlightCommentsOpen((prev) => !prev);
                  }}
                  commentsOpen={inlineSpotlightCommentsOpen}
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx(
                        (prev) =>
                          (prev - 1 + spotlightSlides.length) %
                          spotlightSlides.length
                      )
                    }
                    aria-label="Previous Islamic Corner slide"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/80 text-slate-300 hover:border-emerald-400/50 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1.5 px-1">
                    {spotlightSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Islamic Corner slide ${idx + 1}: ${s.title}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === slideIdx
                            ? 'w-5 bg-emerald-400'
                            : 'w-2 bg-slate-600 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev + 1) % spotlightSlides.length)
                    }
                    aria-label="Next Islamic Corner slide"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/80 text-slate-300 hover:border-emerald-400/50 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {inlineSpotlightCommentsOpen && (
                <div className="mt-4">
                  <CommentPanel
                    targetId={currentSpotlightTargetId}
                    entry={engagement[currentSpotlightTargetId]}
                    onAddComment={onAddComment}
                    isAdmin={isAdmin}
                    onDeleteComment={onDeleteComment}
                    compact
                  />
                </div>
              )}
            </div>
          )}

          {/* Interactive Tasbih Counter */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-500/25 bg-[#0D1422] p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300">
                  <Moon className="h-3.5 w-3.5" />
                  Digital Tasbih
                </span>
                <button
                  type="button"
                  onClick={() => setCount(0)}
                  aria-label="Reset Tasbih counter"
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {DHIKR_PHRASES.map((phrase, idx) => (
                  <button
                    key={phrase.label}
                    type="button"
                    onClick={() => setDhikrIndex(idx)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      dhikrIndex === idx
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {phrase.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-4 text-center">
              <p className="text-2xl font-semibold text-emerald-300" dir="rtl">
                {currentDhikr.arabic}
              </p>
              <p className="mt-1 text-xs text-slate-400">{currentDhikr.meaning}</p>
            </div>

            <button
              type="button"
              onClick={() => setCount((c) => c + 1)}
              className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 px-5 py-3 text-white shadow-lg transition-all hover:from-emerald-500 hover:to-blue-500 active:scale-[0.99] cursor-pointer"
            >
              <span className="text-sm font-semibold">Tap to Count</span>
              <span className="font-mono text-lg font-bold tabular-nums">
                {count}{' '}
                <span className="text-xs font-normal opacity-80">
                  ({cycleProgress}/33)
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Resource Cards with Like & Comment */}
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleResources.map((item) => {
            const targetId = `islamic-res:${item.id}`;
            const isCommentsOpen = Boolean(openCardComments[item.id]);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1422] p-6 transition-colors hover:border-emerald-500/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-medium text-emerald-300">{item.kind}</span>
                    <span className="font-mono text-[11px] text-blue-300">
                      {item.reference}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>

                  {item.arabic && (
                    <div className="my-4 rounded-xl border border-white/10 bg-[#060A12] px-4 py-4 text-right">
                      <p className="text-xl leading-loose text-emerald-200" dir="rtl">
                        {item.arabic}
                      </p>
                      {item.transliteration && (
                        <p className="mt-2 text-left text-xs italic text-slate-400">
                          {item.transliteration}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {item.translation}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-white/8 pt-3">
                  <div className="flex items-start gap-2 text-xs text-slate-400">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                    <span>{item.notes}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <EngagementBar
                      targetId={targetId}
                      entry={engagement[targetId]}
                      onLike={onLike}
                      onToggleComments={() =>
                        setOpenCardComments((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      commentsOpen={isCommentsOpen}
                      compact
                    />
                  </div>

                  {isCommentsOpen && (
                    <CommentPanel
                      targetId={targetId}
                      entry={engagement[targetId]}
                      onAddComment={onAddComment}
                      isAdmin={isAdmin}
                      onDeleteComment={onDeleteComment}
                      compact
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Spotlight Detail Modal */}
      {selectedSpotlight && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSpotlight.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
          onClick={() => setSelectedSpotlight(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-emerald-500/25 bg-[#0B111C] shadow-2xl"
          >
            <div className="relative h-52 sm:h-60 w-full overflow-hidden">
              <img
                src={selectedSpotlight.imageUrl}
                alt={selectedSpotlight.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B111C] via-[#0B111C]/60 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedSpotlight(null)}
                aria-label="Close spotlight"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-white/15 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-xs font-medium text-emerald-300">
                  {selectedSpotlight.kicker}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                  {selectedSpotlight.title}
                </h3>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {selectedSpotlight.arabic && (
                <div className="rounded-xl border border-white/10 bg-[#060A12] p-4 text-right">
                  <p className="text-xl leading-loose text-emerald-200" dir="rtl">
                    {selectedSpotlight.arabic}
                  </p>
                  {selectedSpotlight.transliteration && (
                    <p className="mt-1 text-left text-xs italic text-slate-400">
                      {selectedSpotlight.transliteration} · {selectedSpotlight.reference}
                    </p>
                  )}
                </div>
              )}

              {selectedSpotlight.equationLatex && (
                <div className="rounded-xl border border-blue-500/20 bg-slate-900/70 p-4 text-center">
                  <KatexFormula latex={selectedSpotlight.equationLatex} displayMode />
                </div>
              )}

              <RichArticleContent content={selectedSpotlight.fullContent} />

              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {selectedSpotlight.reference || 'Islamic Corner Spotlight'}
                  </span>
                  <EngagementBar
                    targetId={`islamic:${selectedSpotlight.id}`}
                    entry={engagement[`islamic:${selectedSpotlight.id}`]}
                    onLike={(id) => {
                      if (selectedSpotlight.isFaithDiscoveryTrigger) {
                        onFaithDiscoveryInteract();
                      }
                      return onLike(id);
                    }}
                  />
                </div>

                <CommentPanel
                  targetId={`islamic:${selectedSpotlight.id}`}
                  entry={engagement[`islamic:${selectedSpotlight.id}`]}
                  onAddComment={onAddComment}
                  isAdmin={isAdmin}
                  onDeleteComment={onDeleteComment}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default IslamicSection;
