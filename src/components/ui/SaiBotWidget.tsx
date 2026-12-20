import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { SAIBOT_QA } from '../../config/profile.config';

interface ChatMsg {
  from: 'bot' | 'user';
  text: string;
}

export const SaiBotWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: 'bot',
      text: "Hi! I'm SaiBot — ask me about Sai's verified AI/ML projects, 3D work, or stack."
    }
  ]);

  const answerQuery = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const low = trimmed.toLowerCase();
    let reply =
      'Sai has 8 verified public projects on GitHub: AgriShield AI, NeuroML Studio, Fall Detection, Smart Predictive Maintenance AI, Hostel Management System, AI Answer Auditor, CareBridge AI, and MediConnect 2.0.';

    if (low.includes('best') || low.includes('project')) {
      reply = SAIBOT_QA[0].reply;
    } else if (low.includes('3d') || low.includes('ml') || low.includes('robot') || low.includes('vision')) {
      reply = SAIBOT_QA[1].reply;
    } else if (low.includes('skill') || low.includes('stack') || low.includes('tech')) {
      reply = SAIBOT_QA[2].reply;
    } else if (low.includes('contact') || low.includes('touch') || low.includes('email')) {
      reply = SAIBOT_QA[3].reply;
    }

    setMessages((prev) => [...prev, { from: 'user', text: trimmed }, { from: 'bot', text: reply }]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="glass-editorial flex w-[330px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl shadow-2xl">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <div className="flex items-center gap-2 font-mono-tech text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="font-semibold text-[var(--ink)]">SaiBot</span>
              <span className="text-[var(--ink-soft)]">· offline brain</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
              aria-label="Close SaiBot"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="custom-scroll max-h-56 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 leading-relaxed ${
                  m.from === 'bot'
                    ? 'bg-[var(--surface)] text-[var(--ink)]'
                    : 'ml-6 bg-[var(--accent)]/20 text-[var(--ink)] border border-[var(--accent)]/35'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-hairline px-3 py-2">
            {SAIBOT_QA.map((item) => (
              <button
                key={item.chip}
                type="button"
                onClick={() => answerQuery(item.chip)}
                className="rounded-full border border-hairline bg-[var(--surface)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
              >
                {item.chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              answerQuery(input);
            }}
            className="flex items-center gap-2 border-t border-hairline p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about CV, 3D, React..."
              className="flex-1 bg-transparent px-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-soft)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--ink)] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold text-[var(--bg)] cursor-pointer"
            >
              Ask
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          data-cursor="CHAT"
          onClick={() => setOpen(true)}
          aria-label="Ask SaiBot"
          className="glass-editorial inline-flex items-center gap-2 rounded-full p-3 sm:px-4 sm:py-2.5 font-mono-tech text-xs text-[var(--ink)] shadow-lg transition hover:border-[var(--accent)] cursor-pointer"
        >
          <MessageSquare className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-[var(--accent)]" />
          <span className="hidden sm:inline">Ask SaiBot</span>
        </button>
      )}
    </div>
  );
};
