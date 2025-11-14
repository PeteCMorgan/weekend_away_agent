'use client';

import { useState, useRef, useEffect } from 'react';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function Chat() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: 'Hi! I’m your Bowral–Berrima weekend concierge. Ask me about cafés, pubs, wineries, vintage & antiques, swimming holes, or tweak the 2‑day plan.' }
  ]);
  const [input, setInput] = useState('What are two wineries to book in Berrima tomorrow?');
  const listRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text) return;
    setInput('');
    const next = [...messages, { role: 'user', content: text } as Msg];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next })
      });
      const data = await res.json();
      if (data?.content) {
        setMessages([...next, { role: 'assistant', content: data.content }]);
      } else {
        setMessages([...next, { role: 'assistant', content: 'Hmm, I hit a snag answering that. Try rephrasing?' }]);
      }
    } catch (e: any) {
      setMessages([...next, { role: 'assistant', content: 'Network error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="mx-auto max-w-screen-sm h-[100dvh] flex flex-col">
      {/* Header */}
      <header className="glass shadow-soft p-3 sticky top-0 z-10 flex items-center gap-3">
        <div className="h-9 w-9 rounded-2xl bg-white/10 grid place-items-center">💬</div>
        <div>
          <h1 className="text-lg font-semibold">Bowral–Berrima Chat</h1>
          <p className="text-xs text-white/70">Ask me about cafés · pubs · wineries · vintage · swims</p>
        </div>
      </header>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            <div className={`inline-block card p-3 ${m.role === 'user' ? 'bg-white/10' : 'glass'}`}>
              <p className="text-sm whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && <div className="text-left"><div className="inline-block card p-3 glass text-sm opacity-80">Thinking…</div></div>}
      </div>

      {/* Input */}
      <footer className="p-3 glass sticky bottom-0">
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 chip bg-transparent outline-none text-sm"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about breakfast spots, pubs, wineries…"
          />
          <button onClick={send} className="px-4 py-2 chip hover:bg-white/10">Send</button>
        </div>
        <p className="mt-2 text-[11px] text-white/60">Tip: Ask “swap my Day 2 for more vintage” or “add a kid‑friendly lunch”.</p>
      </footer>
    </div>
  );
}
