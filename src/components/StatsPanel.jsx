import React from 'react';
import { Clock, Flame, Award, Calendar } from 'lucide-react';

function getDayKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

export default function StatsPanel({ history, isLightTheme }) {
  const todayKey = getDayKey(0);
  const todayMins = history[todayKey]?.minutes || 0;
  const totalSessions = Object.values(history).reduce((acc, v) => acc + (v.sessions || 0), 0);

  let weeklyMins = 0;
  let monthlyMins = 0;
  for (let i = 0; i < 30; i++) {
    const mins = history[getDayKey(i)]?.minutes || 0;
    if (i < 7) weeklyMins += mins;
    monthlyMins += mins;
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const mins = history[getDayKey(i)]?.minutes || 0;
    if (mins > 0) streak += 1;
    else if (i > 0) break;
  }

  // Last 7 days bar chart data
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const offset = 6 - i;
    const key = getDayKey(offset);
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return {
      label: d.toLocaleDateString([], { weekday: 'short' }).slice(0, 2),
      minutes: history[key]?.minutes || 0,
    };
  });
  const maxBar = Math.max(30, ...last7.map((d) => d.minutes));

  // Last 56 days (8 weeks) calendar heatmap
  const heatmapDays = Array.from({ length: 56 }, (_, i) => {
    const key = getDayKey(55 - i);
    const mins = history[key]?.minutes || 0;
    return { key, mins };
  });

  const tileCls = isLightTheme
    ? 'border-slate-900/10 bg-white/50'
    : 'border-white/10 bg-white/[0.04]';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: Clock, label: 'Today', value: `${todayMins}m` },
          { icon: Calendar, label: 'Weekly', value: `${weeklyMins}m` },
          { icon: Award, label: 'Monthly', value: `${monthlyMins}m` },
          { icon: Flame, label: 'Streak', value: `${streak}d` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className={`p-2.5 rounded-2xl border ${tileCls}`}>
              <div className="flex items-center gap-1.5 text-[10px] opacity-65 mb-0.5">
                <Icon className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                <span>{item.label}</span>
              </div>
              <div className="font-mono-clock text-lg font-semibold">{item.value}</div>
            </div>
          );
        })}
      </div>

      <div className={`p-3 rounded-2xl border ${tileCls}`}>
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider opacity-65 mb-2">
          <span>Weekly Graph</span>
          <span>{totalSessions} sessions</span>
        </div>
        <div className="flex items-end justify-between gap-1.5 h-16">
          {last7.map((day, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div
                className="w-full rounded-t-md transition-all duration-500 min-h-[3px]"
                style={{
                  height: `${Math.max(5, Math.round((day.minutes / maxBar) * 100))}%`,
                  background: day.minutes > 0 ? 'var(--accent)' : 'rgba(148,163,184,0.2)',
                }}
                title={`${day.minutes}m`}
              />
              <span className="text-[9px] opacity-55">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`p-3 rounded-2xl border ${tileCls}`}>
        <div className="text-[10px] uppercase tracking-wider opacity-65 mb-2">
          8-Week Heatmap
        </div>
        <div className="grid grid-cols-14 gap-1">
          {heatmapDays.map((cell) => {
            const intensity =
              cell.mins >= 90 ? 1 : cell.mins >= 50 ? 0.72 : cell.mins >= 20 ? 0.45 : cell.mins > 0 ? 0.25 : 0;
            return (
              <div
                key={cell.key}
                title={`${cell.key}: ${cell.mins}m`}
                className="aspect-square rounded-[3px]"
                style={{
                  background: intensity > 0 ? 'var(--accent)' : 'rgba(148,163,184,0.16)',
                  opacity: intensity > 0 ? intensity : 1,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
