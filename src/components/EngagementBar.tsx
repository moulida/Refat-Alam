import React, { useState } from 'react';
import { Heart, MessageSquare, Send, Trash2 } from 'lucide-react';
import type { EngagementEntry } from '../types';

interface EngagementBarProps {
  targetId: string;
  entry?: EngagementEntry;
  onLike: (targetId: string) => void | Promise<void>;
  onToggleComments?: () => void;
  commentsOpen?: boolean;
  compact?: boolean;
}

export const EngagementBar: React.FC<EngagementBarProps> = ({
  targetId,
  entry,
  onLike,
  onToggleComments,
  commentsOpen = false,
  compact = false,
}) => {
  const likes = entry?.likes ?? 0;
  const userLikes = entry?.userLikes ?? 0;
  const commentCount = entry?.comments?.length ?? 0;
  const [pulse, setPulse] = useState(false);

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPulse(true);
    setTimeout(() => setPulse(false), 180);
    void onLike(targetId);
  };

  const likeTooltip =
    userLikes >= 3
      ? 'You reached 3/3 likes — click again to reset to 0'
      : `Like (${userLikes}/3 per person — 4th click resets to 0)`;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-2.5"
    >
      <button
        type="button"
        onClick={handleLikeClick}
        title={likeTooltip}
        aria-label={`Like (${likes} total, ${userLikes} of 3 used${userLikes >= 3 ? ', click again to reset to 0' : ''})`}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 transition-all cursor-pointer whitespace-nowrap shrink-0 hover:border-rose-400/50 hover:text-rose-300 ${
          compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
        } ${likes > 0 || userLikes > 0 ? 'text-rose-300 border-rose-500/30' : 'text-slate-300'} ${
          pulse ? 'scale-105' : 'scale-100'
        }`}
      >
        <Heart
          className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${
            likes > 0 || userLikes > 0 ? 'fill-rose-500/80 text-rose-400' : ''
          }`}
        />
        <span className="font-mono font-semibold tabular-nums">{likes}</span>
        {userLikes > 0 && (
          <span className="font-mono text-[10px] text-rose-300/75 tabular-nums">
            ({userLikes}/3)
          </span>
        )}
        {!compact && <span>{userLikes >= 3 ? 'Reset (3/3)' : 'Like'}</span>}
      </button>

      {onToggleComments ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComments();
          }}
          aria-expanded={commentsOpen}
          aria-label={`Comments (${commentCount})`}
          className={`inline-flex items-center gap-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
          } ${
            commentsOpen
              ? 'border-blue-400/50 bg-blue-600/20 text-blue-200'
              : 'border-white/15 bg-slate-900/80 text-slate-300 hover:border-blue-400/50 hover:text-white'
          }`}
        >
          <MessageSquare className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          <span className="font-mono font-semibold tabular-nums">{commentCount}</span>
          {!compact && <span>Comments</span>}
        </button>
      ) : (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/60 text-slate-300 whitespace-nowrap shrink-0 ${
            compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-2 text-xs'
          }`}
        >
          <MessageSquare className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          <span className="font-mono font-semibold tabular-nums">{commentCount}</span>
        </span>
      )}
    </div>
  );
};

interface CommentPanelProps {
  targetId: string;
  entry?: EngagementEntry;
  onAddComment: (
    targetId: string,
    text: string,
    author: string
  ) => Promise<'admin-trigger' | 'posted'>;
  isAdmin?: boolean;
  onDeleteComment?: (targetId: string, commentId: string) => void | Promise<void>;
  compact?: boolean;
}

export const CommentPanel: React.FC<CommentPanelProps> = ({
  targetId,
  entry,
  onAddComment,
  isAdmin = false,
  onDeleteComment,
  compact = false,
}) => {
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const comments = entry?.comments ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const cleaned = text.trim();
    if (!cleaned) return;
    setBusy(true);
    setError(null);
    try {
      await onAddComment(targetId, cleaned, author.trim() || 'Visitor');
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-xl border border-white/10 bg-[#080E19] ${
        compact ? 'p-3.5 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div className="flex items-center justify-between">
        <h4 className="font-display text-sm font-semibold text-white">
          Discussion ({comments.length})
        </h4>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
          {entry?.likes ?? 0} likes · {comments.length} comments
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'sm:grid-cols-4'}`}>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (optional)"
            maxLength={60}
            className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
          <div className={`flex gap-2 ${compact ? '' : 'sm:col-span-3'}`}>
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment..."
              maxLength={1000}
              className="flex-1 min-w-0 rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-emerald-500 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{busy ? 'Posting...' : 'Comment'}</span>
            </button>
          </div>
        </div>
        {error && <p className="text-xs text-rose-300">{error}</p>}
      </form>

      {comments.length > 0 ? (
        <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-lg border border-white/8 bg-slate-900/65 px-3.5 py-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-emerald-300">{comment.author}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                  {isAdmin && onDeleteComment && (
                    <button
                      type="button"
                      onClick={() => void onDeleteComment(targetId, comment.id)}
                      aria-label="Delete comment"
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-1 text-slate-200 leading-relaxed break-words">
                {comment.text}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-500">
          No comments yet. Share a thought or question above.
        </p>
      )}
    </div>
  );
};
