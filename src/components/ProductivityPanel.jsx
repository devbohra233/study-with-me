import React, { useState } from 'react';
import { Check, Plus, Trash2, Flame, Clock, Award, Calendar, Eraser } from 'lucide-react';

export default function ProductivityPanel({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  notes,
  onChangeNotes,
  onClearNotes,
  stats,
  isLightTheme,
}) {
  const [taskInput, setTaskInput] = useState('');

  const surface = isLightTheme
    ? 'bg-white/75 border-slate-200/80 text-slate-900 shadow-lg shadow-slate-900/5'
    : 'bg-white/[0.05] border-white/10 text-slate-100 shadow-xl shadow-black/30';
  const muted = isLightTheme ? 'text-slate-500' : 'text-slate-400';

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = taskInput.trim();
    if (!trimmed) return;
    onAddTodo(trimmed);
    setTaskInput('');
  };

  return (
    <div className="space-y-5">
      {/* Study Stats */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-5 ${surface}`}>
        <h3 className="text-sm font-semibold mb-3.5">Study Stats</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Clock, label: "Today's Focus", value: `${stats.todayMinutes}m` },
            { icon: Award, label: 'Sessions', value: stats.completedSessions },
            { icon: Flame, label: 'Daily Streak', value: `${stats.streak}d` },
            { icon: Calendar, label: 'Weekly Focus', value: `${stats.weeklyMinutes}m` },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`p-3 rounded-2xl border ${
                  isLightTheme ? 'border-slate-200/80 bg-slate-100/60' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className={`flex items-center gap-1.5 text-[11px] mb-1 ${muted}`}>
                  <Icon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  <span>{item.label}</span>
                </div>
                <div className="font-mono-clock text-xl font-semibold">{item.value}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Todo List */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-5 ${surface}`}>
        <h3 className="text-sm font-semibold mb-3">Session Tasks</h3>
        <form onSubmit={handleAdd} className="flex gap-2 mb-3">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Add a study task..."
            className={`flex-1 px-3.5 py-2 rounded-xl text-sm border outline-none transition ${
              isLightTheme
                ? 'bg-white/80 border-slate-200 focus:border-indigo-400'
                : 'bg-black/25 border-white/10 focus:border-[var(--accent)]'
            }`}
          />
          <button
            type="submit"
            aria-label="Add task"
            className="p-2.5 rounded-xl text-white transition cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {todos.length === 0 && (
            <p className={`text-xs text-center py-4 ${muted}`}>No tasks yet. Add one above.</p>
          )}
          {todos.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-sm ${
                isLightTheme ? 'border-slate-200/70 bg-white/50' : 'border-white/10 bg-white/[0.02]'
              }`}
            >
              <button
                onClick={() => onToggleTodo(t.id)}
                className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                    t.done ? 'border-transparent text-white' : 'border-slate-400/50'
                  }`}
                  style={t.done ? { background: 'var(--accent)' } : undefined}
                >
                  {t.done && <Check className="w-3 h-3" />}
                </span>
                <span className={`truncate ${t.done ? 'line-through opacity-50' : ''}`}>{t.text}</span>
              </button>
              <button
                onClick={() => onDeleteTodo(t.id)}
                aria-label="Delete task"
                className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:text-rose-400 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-5 ${surface}`}>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-semibold">Quick Notes</h3>
          <button
            onClick={onClearNotes}
            className={`inline-flex items-center gap-1 text-xs hover:text-rose-400 transition cursor-pointer ${muted}`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
        <textarea
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Jot down formulas, reminders, or reflections... (auto-saved)"
          rows={4}
          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none resize-none transition ${
            isLightTheme
              ? 'bg-white/80 border-slate-200 focus:border-indigo-400'
              : 'bg-black/25 border-white/10 focus:border-[var(--accent)]'
          }`}
        />
      </div>
    </div>
  );
}
