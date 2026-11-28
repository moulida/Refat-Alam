import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import CodeBlock from './CodeBlock';

interface KatexFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const KatexFormula: React.FC<KatexFormulaProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      katex.render(latex, el, {
        displayMode,
        throwOnError: false,
        strict: false,
        output: 'html',
      });
    } catch {
      el.textContent = latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      ref={containerRef}
      className={`${displayMode ? 'block overflow-x-auto py-1' : 'inline-block align-middle'} ${className}`}
    />
  );
};

function renderInlineTokens(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match inline math ($...$), inline code (`...`), and bold (**...**)
  const tokenRegex = /(\$[^$\n]+?\$|`[^`\n]+?`|\*\*[^*\n]+?\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(
        <KatexFormula
          key={`math-${keyCounter++}`}
          latex={token.slice(1, -1)}
          displayMode={false}
          className="px-0.5 text-blue-200"
        />
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`code-${keyCounter++}`}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-300 border border-white/10"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`bold-${keyCounter++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

interface RichArticleContentProps {
  content: string;
}

export const RichArticleContent: React.FC<RichArticleContentProps> = ({ content }) => {
  // Split fenced code blocks and display math blocks first
  const blockRegex = /(```[\w-]*\n[\s\S]*?```|\$\$[\s\S]*?\$\$)/g;
  const segments = content.split(blockRegex);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-slate-300">
      {segments.map((segment, index) => {
        const trimmed = segment.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
          const firstNewline = trimmed.indexOf('\n');
          const lang =
            firstNewline > 3 ? trimmed.slice(3, firstNewline).trim() : 'text';
          const codeBody =
            firstNewline !== -1
              ? trimmed.slice(firstNewline + 1, -3).replace(/\n$/, '')
              : trimmed.slice(3, -3);
          return <CodeBlock key={`block-${index}`} code={codeBody} language={lang} />;
        }

        if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
          const formula = trimmed.slice(2, -2).trim();
          return (
            <div
              key={`disp-math-${index}`}
              className="my-4 rounded-xl border border-blue-500/20 bg-slate-900/70 px-4 py-3 text-center"
            >
              <KatexFormula latex={formula} displayMode={true} />
            </div>
          );
        }

        // Split paragraphs on blank lines
        const paragraphs = trimmed.split(/\n\s*\n/);
        return (
          <React.Fragment key={`text-${index}`}>
            {paragraphs.map((para, pIdx) => {
              const lines = para.split('\n').map((l) => l.trim()).filter(Boolean);
              if (lines.length === 0) return null;

              const isList = lines.every(
                (l) => /^(\d+\.|-|\*)\s+/.test(l)
              );

              if (isList) {
                return (
                  <ul key={`list-${index}-${pIdx}`} className="space-y-2 pl-5 list-disc marker:text-emerald-400">
                    {lines.map((line, lIdx) => {
                      const clean = line.replace(/^(\d+\.|-|\*)\s+/, '');
                      return (
                        <li key={`li-${lIdx}`} className="text-slate-300">
                          {renderInlineTokens(clean)}
                        </li>
                      );
                    })}
                  </ul>
                );
              }

              if (para.startsWith('### ')) {
                return (
                  <h4
                    key={`h4-${index}-${pIdx}`}
                    className="pt-2 font-display text-lg font-semibold text-white"
                  >
                    {renderInlineTokens(para.slice(4))}
                  </h4>
                );
              }

              return (
                <p key={`p-${index}-${pIdx}`} className="text-slate-300">
                  {renderInlineTokens(para)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
