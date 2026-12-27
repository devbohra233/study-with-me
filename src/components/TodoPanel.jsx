import React, { useState } from 'react';
import { Plus, Check, Trash2, GripVertical } from 'lucide-react';

const PRIORITY_STYLES = {
  high: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  medium: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  low: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
};

export default function TodoPanel({ todos, setTodos, isLightTheme }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dragIndex, setDragIndex] = useState(null);

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      { id: Date.now(), text: trimmed, done: false, priority },
      ...prev,
    ]);
    setText('');
  };

  const handleDrop = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setTodos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  const inputCls = isLightTheme
    ? 'bg-slate-900/5 border-slate-900/10 text-slate-900'
    : 'bg-black/25 border-white/12 text-slate-100';

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a focus task..."
            className={`flex-1 px-3 py-2 rounded-xl text-xs border outline-none focus:border-[var(--accent)] ${inputCls}`}
          />
          <button
            type="submit"
            className="p-2 rounded-xl text-white shrink-0 transition hover:scale-105 cursor-pointer"
            style={{ background: 'var(--accent)' }}
            aria-label="Add task"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {['high', 'medium', 'low'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border capitalize transition cursor-pointer ${
                priority === p ? PRIORITY_STYLES[p] : 'border-white/10 opacity-50 hover:opacity-80'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </form>

      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
        {todos.length === 0 && (
          <p className="text-[11px] opacity-55 text-center py-6">
            No tasks yet. Drag items to reorder.
          </p>
        )}
        {todos.map((t, idx) => (
          <div
            key={t.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            onDragEnd={() => setDragIndex(null)}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs transition ${
              dragIndex === idx ? 'opacity-50' : 'opacity-100'
            } ${
              isLightTheme ? 'border-slate-900/10 bg-white/50' : 'border-white/10 bg-white/[0.04]'
            }`}
          >
            <GripVertical className="w-3.5 h-3.5 opacity-35 shrink-0 cursor-grab" />
            <button
              onClick={() =>
                setTodos((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
              }
              className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition cursor-pointer ${
                t.done ? 'border-transparent text-white' : 'border-slate-400/50'
              }`}
              style={t.done ? { background: 'var(--accent)' } : undefined}
              aria-label="Complete task"
            >
              {t.done && <Check className="w-3 h-3" />}
            </button>
            <span className={`flex-1 truncate ${t.done ? 'line-through opacity-50' : ''}`}>
              {t.text}
            </span>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded-full border capitalize shrink-0 ${
                PRIORITY_STYLES[t.priority || 'medium']
              }`}
            >
              {t.priority || 'medium'}
            </span>
            <button
              onClick={() => setTodos((prev) => prev.filter((x) => x.id !== t.id))}
              className="p-1 opacity-50 hover:opacity-100 hover:text-rose-400 transition cursor-pointer"
              aria-label="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
