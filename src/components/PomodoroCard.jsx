import React from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { POMODORO_PRESETS } from '../data/constants';

export default function PomodoroCard({
  mode,
  presetId,
  customFocus,
  customBreak,
  secondsLeft,
  totalSeconds,
  isRunning,
  onSelectPreset,
  onUpdateCustom,
  onToggleRun,
  onReset,
  onSkipBreak,
  isLightTheme,
  focusMode = false,
}) {
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  const radius = focusMode ? 140 : 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const surface = isLightTheme
    ? 'bg-white/75 border-slate-200/80 text-slate-900 shadow-xl shadow-slate-900/5'
    : 'bg-white/[0.05] border-white/10 text-slate-100 shadow-2xl shadow-black/40';

  const muted = isLightTheme ? 'text-slate-500' : 'text-slate-400';

  return (
    <div
      className={`rounded-3xl border backdrop-blur-2xl flex flex-col items-center transition-all duration-300 ${
        focusMode ? 'p-8 sm:p-12 border-white/15 bg-black/25' : `p-6 sm:p-8 ${surface}`
      }`}
    >
      {/* Preset Pills */}
      {!focusMode && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        {POMODORO_PRESETS.map((p) => {
          const active = presetId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onSelectPreset(p.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                active
                  ? 'text-white shadow-md'
                  : isLightTheme
                  ? 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
              style={active ? { background: 'var(--accent)' } : undefined}
            >
              {p.label}
            </button>
          );
        })}
        </div>
      )}

      {/* Custom Timer Inputs */}
      {!focusMode && presetId === 'custom' && (
        <div className="flex items-center gap-3 mb-5 text-xs">
          <label className="flex items-center gap-1.5">
            <span className={muted}>Focus (m)</span>
            <input
              type="number"
              min="1"
              max="180"
              value={customFocus}
              onChange={(e) => onUpdateCustom(Number(e.target.value) || 1, customBreak)}
              className="w-16 px-2 py-1 rounded-lg bg-black/20 border border-white/15 text-center outline-none"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className={muted}>Break (m)</span>
            <input
              type="number"
              min="1"
              max="60"
              value={customBreak}
              onChange={(e) => onUpdateCustom(customFocus, Number(e.target.value) || 1)}
              className="w-16 px-2 py-1 rounded-lg bg-black/20 border border-white/15 text-center outline-none"
            />
          </label>
        </div>
      )}

      {/* Circular Animated Timer */}
      <div
        className={`relative flex items-center justify-center my-2 transition-all duration-300 ${
          focusMode ? 'w-72 h-72 sm:w-84 sm:h-84' : 'w-64 h-64'
        }`}
      >
        <svg
          className="w-full h-full -rotate-90"
          viewBox={focusMode ? '0 0 320 320' : '0 0 260 260'}
        >
          <circle
            cx={focusMode ? 160 : 130}
            cy={focusMode ? 160 : 130}
            r={radius}
            fill="none"
            stroke={isLightTheme ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)'}
            strokeWidth="8"
          />
          <circle
            cx={focusMode ? 160 : 130}
            cy={focusMode ? 160 : 130}
            r={radius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-xs uppercase tracking-[0.2em] font-semibold mb-2 px-2.5 py-0.5 rounded-full"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {mode === 'focus' ? 'Focus' : 'Break'}
          </span>
          <div
            className={`font-mono-clock font-semibold tracking-tight ${
              focusMode ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'
            }`}
          >
            {mins}:{secs}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={onReset}
          title="Reset Timer (R)"
          className={`p-3 rounded-2xl border transition cursor-pointer ${
            isLightTheme
              ? 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700'
              : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
          }`}
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={onToggleRun}
          title="Start / Pause (Space)"
          className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-white font-semibold shadow-lg transition hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          style={{
            background: 'var(--accent)',
            boxShadow: '0 10px 28px -8px var(--accent)',
          }}
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          <span>{isRunning ? 'Pause' : secondsLeft < totalSeconds ? 'Resume' : 'Start'}</span>
        </button>

        {mode === 'break' && (
          <button
            onClick={onSkipBreak}
            title="Skip Break"
            className={`p-3 rounded-2xl border transition cursor-pointer ${
              isLightTheme
                ? 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700'
                : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            <SkipForward className="w-5 h-5" />
          </button>
        )}
      </div>

      {!focusMode && (
        <p className={`mt-5 text-[11px] ${muted}`}>
          Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-white/10">Space</kbd> Start/Pause ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10">R</kbd> Reset ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10">F</kbd> Focus Mode
        </p>
      )}
    </div>
  );
}
