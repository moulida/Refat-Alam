import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  Globe,
  Loader2,
  Send,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { ChatMessage, GroundingSource } from '../types';
import { RichArticleContent } from './MathText';
import { ApiUnavailableError, fetchApiJson, hasExternalApi } from '../lib/api';

const STARTER_PROMPTS = [
  'Explain E = mc² with an example',
  'Tell me about Al-Khwarizmi & Algebra',
  'Compare Python vs Java for beginners',
];

const CornerAI: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'search' | 'fast'>('fast');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Assalamu Alaikum! I'm **Refat AI**, your study assistant on **refatsweb.com**. Ask me about relativity ($E = mc^2$), geometry, Islamic Golden Age science & duas, Python, Java, or live web topics.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    if (!hasExternalApi()) {
      setErrorMsg(
        'Refat AI requires the standalone backend API. Deploy the /backend service and set VITE_API_BASE_URL in Cloudflare Pages.'
      );
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const data = await fetchApiJson<{
        text?: string;
        sources?: GroundingSource[];
        modelUsed?: string;
        fallbackNotice?: string;
      }>('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const botMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.text || 'No response text returned.',
        sources: Array.isArray(data.sources) ? data.sources : [],
        modelUsed: data.modelUsed,
      };
      setMessages((prev) => [...prev, botMsg]);
      if (typeof data.fallbackNotice === 'string') {
        setErrorMsg(data.fallbackNotice);
      }
    } catch (err) {
      if (err instanceof ApiUnavailableError) {
        setErrorMsg(
          'Backend API unreachable. Verify VITE_API_BASE_URL points to your running /backend server.'
        );
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to reach Refat AI right now.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setErrorMsg(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: "Conversation cleared. Ask me anything about math, physics, Python, or Java!",
      },
    ]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Refat AI Assistant"
          className="inline-flex h-12 sm:h-13 items-center gap-2.5 rounded-full border border-blue-400/35 bg-gradient-to-r from-blue-600 to-emerald-600 px-4 sm:px-5 text-sm font-semibold text-white shadow-2xl shadow-blue-950/60 transition-transform hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 cursor-pointer"
        >
          <Bot className="h-5 w-5" />
          <span className="whitespace-nowrap">Ask Refat AI</span>
        </button>
      )}

      {isOpen && (
        <section
          aria-label="Refat AI Assistant"
          className="fixed inset-x-2.5 bottom-2.5 sm:inset-auto sm:bottom-4 sm:right-4 flex h-[82dvh] sm:h-[580px] sm:w-[420px] max-h-[85dvh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0A101C] shadow-2xl shadow-black/80"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0F1727] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-emerald-600 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold text-white truncate">
                  Refat AI Tutor
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  Math · Physics · Code Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Refat AI Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0B1220] px-4 py-2">
            <span className="text-[11px] font-medium text-slate-400">Mode</span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-950/70 p-0.5">
              <button
                type="button"
                onClick={() => setMode('search')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  mode === 'search'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Globe className="h-3 w-3" />
                <span>Search Grounded</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('fast')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  mode === 'fast'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="h-3 w-3" />
                <span>Fast Lite</span>
              </button>
            </div>
          </div>

          {/* Scrollable Chat Thread */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'border border-white/10 bg-[#11192B] text-slate-200'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  ) : (
                    <RichArticleContent content={msg.text} />
                  )}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 flex max-w-[90%] flex-wrap gap-1.5">
                    {msg.sources.slice(0, 4).map((src, sIdx) => (
                      <a
                        key={`${msg.id}-src-${sIdx}`}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-blue-500/25 bg-blue-950/30 px-2 py-1 text-[11px] text-blue-300 hover:border-blue-400 hover:text-white transition-colors"
                      >
                        <span className="max-w-[160px] truncate">{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                <span>Thinking...</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Starter Chips (shown when only welcome message is present) */}
          {messages.length <= 1 && !isLoading && (
            <div className="flex flex-wrap gap-1.5 border-t border-white/8 bg-[#0B1220] px-4 py-2.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 hover:border-emerald-400/50 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#0F1727] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask math, physics, or code..."
              aria-label="Message Refat AI"
              className="flex-1 rounded-xl border border-white/10 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 text-white hover:from-blue-500 hover:to-emerald-500 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

export default CornerAI;
