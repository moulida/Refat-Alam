import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import type { EngagementMap, FormulaCategory, FormulaItem } from '../types';
import { KatexFormula } from './MathText';
import { CommentPanel, EngagementBar } from './EngagementBar';

interface FormulasSectionProps {
  formulas: FormulaItem[];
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

const FORMULA_CATEGORIES: Array<'All' | FormulaCategory> = [
  'All',
  'Physics',
  'Geometry',
  'Algebra',
  'Calculus',
];

const FormulasSection: React.FC<FormulasSectionProps> = ({
  formulas,
  engagement,
  onLike,
  onAddComment,
  isAdmin = false,
  onDeleteComment,
}) => {
  const [filter, setFilter] = useState<'All' | FormulaCategory>('All');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});

  const visibleFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return formulas.filter((f) => {
      const matchesCat = filter === 'All' || f.category === filter;
      const matchesQuery =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q) ||
        f.latex.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [formulas, filter, query]);

  const handleCopyLatex = async (item: FormulaItem) => {
    try {
      await navigator.clipboard.writeText(item.latex);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="formulas" className="border-b border-white/10 bg-[#090E18] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-400">Reference Archive</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Mathematical Formulas Vault
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
              Verified algebraic, geometric, calculus, and physics equations rendered in KaTeX with instant LaTeX copy.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter formulas..."
                aria-label="Filter formulas"
                className="w-full sm:w-56 rounded-xl border border-white/10 bg-[#0D1422] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter formulas by category"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0D1422] p-1"
            >
              {FORMULA_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === cat
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 items-start">
          {visibleFormulas.map((formula) => {
            const isCopied = copiedId === formula.id;
            const targetId = `formula:${formula.id}`;
            const commentsOpen = Boolean(openComments[formula.id]);
            return (
              <div
                key={formula.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1422] p-6 transition-colors hover:border-emerald-500/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-blue-300">{formula.category}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-white">
                        {formula.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyLatex(formula)}
                      aria-label={`Copy LaTeX for ${formula.title}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-emerald-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy LaTeX</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="my-5 rounded-xl border border-white/10 bg-[#060A12] px-4 py-4 text-center">
                    <KatexFormula latex={formula.latex} displayMode />
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">
                    {formula.explanation}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-white/8 pt-3">
                  {formula.variables && (
                    <p className="font-mono text-xs text-slate-400 leading-relaxed">
                      {formula.variables}
                    </p>
                  )}

                  <EngagementBar
                    targetId={targetId}
                    entry={engagement[targetId]}
                    onLike={onLike}
                    onToggleComments={() =>
                      setOpenComments((prev) => ({
                        ...prev,
                        [formula.id]: !prev[formula.id],
                      }))
                    }
                    commentsOpen={commentsOpen}
                    compact
                  />

                  {commentsOpen && (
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
              </div>
            );
          })}
        </div>

        {visibleFormulas.length === 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#0D1422] p-10 text-center text-sm text-slate-400">
            No formulas match your filter. Try clearing the search or choosing All.
          </div>
        )}
      </div>
    </section>
  );
};

export default FormulasSection;
