import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

const KEYWORDS = new Set([
  'def',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'import',
  'from',
  'as',
  'class',
  'public',
  'private',
  'static',
  'void',
  'int',
  'long',
  'double',
  'boolean',
  'String',
  'new',
  'true',
  'false',
  'True',
  'False',
  'None',
  'null',
  'const',
  'let',
  'function',
  'export',
  'async',
  'await',
  'try',
  'catch',
  'all',
  'range',
  'print',
  'System',
]);

function highlightLine(line: string): React.ReactNode[] {
  // Handle single-line comments (# or //)
  const pyCommentIdx = line.indexOf('#');
  const slashCommentIdx = line.indexOf('//');
  let commentIdx = -1;

  if (pyCommentIdx !== -1 && slashCommentIdx !== -1) {
    commentIdx = Math.min(pyCommentIdx, slashCommentIdx);
  } else {
    commentIdx = pyCommentIdx !== -1 ? pyCommentIdx : slashCommentIdx;
  }

  // Only split on comment if not inside quotes
  let codePart = line;
  let commentPart = '';
  if (commentIdx !== -1) {
    const prefix = line.slice(0, commentIdx);
    const singleQuotes = (prefix.match(/'/g) || []).length;
    const doubleQuotes = (prefix.match(/"/g) || []).length;
    if (singleQuotes % 2 === 0 && doubleQuotes % 2 === 0) {
      codePart = prefix;
      commentPart = line.slice(commentIdx);
    }
  }

  const tokenRegex = /("[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      parts.push(codePart.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith("'") && token.endsWith("'"))
    ) {
      parts.push(
        <span key={`str-${keyIdx++}`} className="text-emerald-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      parts.push(
        <span key={`num-${keyIdx++}`} className="text-amber-300">
          {token}
        </span>
      );
    } else if (KEYWORDS.has(token)) {
      parts.push(
        <span key={`kw-${keyIdx++}`} className="text-blue-400 font-medium">
          {token}
        </span>
      );
    } else if (codePart[tokenRegex.lastIndex] === '(') {
      parts.push(
        <span key={`fn-${keyIdx++}`} className="text-cyan-300">
          {token}
        </span>
      );
    } else {
      parts.push(
        <span key={`id-${keyIdx++}`} className="text-slate-200">
          {token}
        </span>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < codePart.length) {
    parts.push(codePart.slice(lastIndex));
  }

  if (commentPart) {
    parts.push(
      <span key="comment" className="text-slate-500 italic">
        {commentPart}
      </span>
    );
  }

  return parts.length > 0 ? parts : [' '];
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'code', title }) => {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#05080F]">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/70 px-4 py-2">
        <span className="font-mono text-xs text-slate-400 whitespace-nowrap">
          {title ? `${title} · ${language}` : language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-4">
            <span className="select-none w-6 shrink-0 text-right text-slate-600 tabular-nums">
              {i + 1}
            </span>
            <span className="whitespace-pre">{highlightLine(line)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CodeBlock;
