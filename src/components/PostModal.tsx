import React, { useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import type { EngagementMap, PostItem } from '../types';
import { RichArticleContent } from './MathText';
import { CommentPanel, EngagementBar } from './EngagementBar';

interface PostModalProps {
  post: PostItem | null;
  onClose: () => void;
  engagement: EngagementMap;
  onLike: (targetId: string) => void | Promise<void>;
  onAddComment: (
    targetId: string,
    text: string,
    author: string
  ) => Promise<'admin-trigger' | 'posted'>;
  isAdmin?: boolean;
  onDeleteComment?: (targetId: string, commentId: string) => void | Promise<void>;
}

const PostModal: React.FC<PostModalProps> = ({
  post,
  onClose,
  engagement,
  onLike,
  onAddComment,
  isAdmin = false,
  onDeleteComment,
}) => {
  useEffect(() => {
    if (!post) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [post, onClose]);

  if (!post) return null;

  const targetId = `post:${post.id}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B111C] shadow-2xl"
      >
        {post.imageUrl ? (
          <div className="relative h-52 sm:h-64 w-full overflow-hidden">
            <img
              src={post.imageUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B111C] via-[#0B111C]/50 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
              <BookOpen className="h-4 w-4" />
              {post.category}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-medium text-emerald-300">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>By {post.authorName}</span>
              {post.createdAtLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{post.createdAtLabel}</span>
                </>
              )}
            </div>

            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {post.title}
            </h2>

            <p className="mt-3 text-base text-slate-300 border-b border-white/10 pb-5">
              {post.summary}
            </p>
          </div>

          <RichArticleContent content={post.content} />

          <div className="space-y-4 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Found this article helpful?
              </span>
              <EngagementBar
                targetId={targetId}
                entry={engagement[targetId]}
                onLike={onLike}
              />
            </div>

            <CommentPanel
              targetId={targetId}
              entry={engagement[targetId]}
              onAddComment={onAddComment}
              isAdmin={isAdmin}
              onDeleteComment={onDeleteComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostModal;
