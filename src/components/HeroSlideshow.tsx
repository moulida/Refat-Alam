import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { EngagementMap, HeroSlide } from '../types';
import { KatexFormula } from './MathText';
import { EngagementBar } from './EngagementBar';

interface HeroSlideshowProps {
  slides: HeroSlide[];
  onSelectSlide: (slide: HeroSlide) => void;
  isModalOpen: boolean;
  engagement: EngagementMap;
  onLike: (targetId: string) => void | Promise<void>;
}

type TopicFilter = 'All' | 'Physics' | 'Islamic Corner' | 'Math & Code';

const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  slides,
  onSelectSlide,
  isModalOpen,
  engagement,
  onLike,
}) => {
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const visibleSlides = useMemo(() => {
    if (topicFilter === 'All') return slides;
    if (topicFilter === 'Math & Code') {
      return slides.filter(
        (s) => s.topic === 'Mathematics' || s.topic === 'Programming'
      );
    }
    return slides.filter((s) => s.topic === topicFilter);
  }, [slides, topicFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [topicFilter]);

  useEffect(() => {
    if (isPaused || isModalOpen || visibleSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, isModalOpen, visibleSlides.length]);

  const currentSlide = visibleSlides[activeIndex] ?? visibleSlides[0] ?? slides[0];
  if (!currentSlide) return null;

  const targetId = `slide:${currentSlide.id}`;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex(
      (prev) => (prev - 1 + visibleSlides.length) % visibleSlides.length
    );
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % visibleSlides.length);
  };

  const physicsCount = slides.filter((s) => s.topic === 'Physics').length;
  const islamicCount = slides.filter((s) => s.topic === 'Islamic Corner').length;
  const mathCodeCount = slides.filter(
    (s) => s.topic === 'Mathematics' || s.topic === 'Programming'
  ).length;

  return (
    <section
      id="home"
      aria-label="Featured Educational Topics"
      className="relative w-full overflow-hidden border-b border-white/10 bg-[#070B12]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        onClick={() => onSelectSlide(currentSlide)}
        className="group relative mx-auto flex min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] w-full cursor-pointer items-end"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {!imgErrors[currentSlide.id] ? (
              <img
                src={currentSlide.imageUrl}
                alt={currentSlide.title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [currentSlide.id]: true }))
                }
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-slate-900 via-[#0B1628] to-emerald-950/50" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#070B12] via-[#070B12]/70 to-[#070B12]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070B12]/90 via-[#070B12]/50 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Topic Filter Segmented Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute top-4 left-0 right-0 z-20 mx-auto max-w-7xl px-5 sm:px-16 lg:px-20"
        >
          <div
            role="tablist"
            aria-label="Filter slideshow topics"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/15 bg-[#0A111D]/85 p-1 backdrop-blur-md"
          >
            {(
              [
                { id: 'All', label: `All (${slides.length})` },
                { id: 'Physics', label: `Physics (${physicsCount})` },
                { id: 'Islamic Corner', label: `Islamic Corner (${islamicCount})` },
                { id: 'Math & Code', label: `Math & Code (${mathCodeCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={topicFilter === tab.id}
                onClick={() => setTopicFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  topicFilter === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Slide Content Overlay */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-24 sm:px-16 sm:pb-24 lg:px-20">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-emerald-300">
              {currentSlide.kicker}
            </p>

            <h1 className="mt-3 font-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
              {currentSlide.title}
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300">
              {currentSlide.subtitle}
            </p>

            {/* Action + Formula + Engagement Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSlide(currentSlide);
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  currentSlide.accent === 'emerald'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/60'
                    : 'bg-blue-600 hover:bg-blue-500 shadow-blue-950/60'
                }`}
              >
                <span>{currentSlide.ctaLabel || 'Explore More'}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <div className="rounded-lg border border-white/15 bg-[#0A111D]/85 px-4 py-2 backdrop-blur-md">
                {currentSlide.templateKind === 'pioneers' ? (
                  <span className="font-mono text-sm text-blue-300">
                    {currentSlide.equationPreview}
                  </span>
                ) : (
                  <KatexFormula
                    latex={currentSlide.equationPreview}
                    className="text-base text-blue-200"
                  />
                )}
              </div>

              <EngagementBar
                targetId={targetId}
                entry={engagement[targetId]}
                onLike={onLike}
                onToggleComments={() => onSelectSlide(currentSlide)}
              />
            </div>
          </div>
        </div>

        {/* Left / Right Navigation Arrows (tablet & desktop) */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0A111D]/75 text-white backdrop-blur-md transition-all hover:border-blue-400/50 hover:bg-blue-600/30 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0A111D]/75 text-white backdrop-blur-md transition-all hover:border-emerald-400/50 hover:bg-emerald-600/30 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Bottom Indicator Dots & Autoplay Control */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-5 left-1/2 z-20 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/10 bg-[#0A111D]/85 px-3.5 py-2 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="flex sm:hidden text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {visibleSlides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  className={`h-2 rounded-full transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'w-6 bg-gradient-to-r from-blue-400 to-emerald-400'
                      : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="flex sm:hidden text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
          <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
            {activeIndex + 1}/{visibleSlides.length}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
            className="text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSlideshow;
