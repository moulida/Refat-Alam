import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { EngagementMap, PostCategory, PostItem } from '../types';
import { EngagementBar } from './EngagementBar';

interface PostsSectionProps {
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  engagement: EngagementMap;
  onLike: (targetId: string) => void | Promise<void>;
}

const CATEGORIES: Array<'All' | PostCategory> = [
  'All',
  'Physics',
  'Mathematics',
  'Programming',
  'Science',
  'Islamic',
];

const PostsSection: React.FC<PostsSectionProps> = ({
  posts,
  onSelectPost,
  engagement,
  onLike,
}) => {
  const [filter, setFilter] = useState<'All' | PostCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPosts = useMemo(() => {
    if (filter === 'All') return posts;
    return posts.filter((p) => p.category === filter);
  }, [posts, filter]);

  return (
    <section id="posts" className="border-b border-white/10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">Editorial Archive</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Posts &amp; Deep Dives
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
              Essays on physics, natural science, Islamic heritage, mathematics, and systems programming. Click any article to read and comment.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter posts by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0D1422] p-1"
          >
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? posts.length
                  : posts.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    filter === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => {
            const hasValidImage = post.imageUrl && !failedImages[post.id];
            const targetId = `post:${post.id}`;
            return (
              <article
                key={post.id}
                onClick={() => onSelectPost(post)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPost(post);
                  }
                }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  {hasValidImage ? (
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [post.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0E1B2E] to-emerald-950/60 p-6 text-center">
                      <BookOpen className="h-8 w-8 text-blue-400/70" />
                      <span className="mt-2 font-display text-sm font-semibold text-slate-300">
                        {post.category}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1422]/85 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-medium text-emerald-300">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                    {post.createdAtLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.createdAtLabel}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-bold leading-snug text-white group-hover:text-blue-300 transition-colors">
                    {post.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-400 line-clamp-3">
                    {post.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-4 text-xs font-medium text-slate-300">
                    <EngagementBar
                      targetId={targetId}
                      entry={engagement[targetId]}
                      onLike={onLike}
                      onToggleComments={() => onSelectPost(post)}
                      compact
                    />
                    <span className="inline-flex items-center gap-1 text-blue-400 group-hover:text-emerald-300 transition-colors">
                      Read Article
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PostsSection;
