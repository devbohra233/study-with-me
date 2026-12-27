import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Headphones, ListChecks, Sparkles, Volume2, BarChart3 } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { QUOTES } from '../data/constants';

const FEATURES = [
  {
    icon: Clock,
    title: 'Precision Pomodoro',
    desc: '25/5, 50/10, 90-minute deep work, or custom intervals with auto-start and gentle chimes.',
  },
  {
    icon: Volume2,
    title: '8 Ambient Soundscapes',
    desc: 'Layer rain, thunder, fireplace, ocean waves, forest birds, café noise, wind, and white noise.',
  },
  {
    icon: Headphones,
    title: 'Instrumental Playlists',
    desc: 'Built-in relaxing Rhodes, piano, and warm tape pads with zero-latency playback.',
  },
  {
    icon: Sparkles,
    title: '10 Atmospheric Scenes',
    desc: 'Switch seamlessly between cozy study rooms, rainy windows, mountain views, and minimal desks.',
  },
  {
    icon: ListChecks,
    title: 'Tasks & Quick Notes',
    desc: 'Capture your session goals and thoughts in one place, automatically saved to Local Storage.',
  },
  {
    icon: BarChart3,
    title: 'Mindful Study Stats',
    desc: 'Track today’s focus minutes, completed sessions, daily streak, and weekly progress.',
  },
];

export default function LandingPage({ onStart, isLightTheme }) {
  const [now, setNow] = useState(new Date());
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const cardSurface = isLightTheme
    ? 'bg-white/70 border-slate-200/80 text-slate-900 shadow-lg shadow-slate-900/5'
    : 'bg-white/[0.04] border-white/10 text-slate-100 shadow-2xl shadow-black/30';

  const mutedText = isLightTheme ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-9 h-9" />
          <span className="text-lg font-semibold tracking-tight">FocusFlow</span>
        </div>
        <button
          onClick={onStart}
          className="px-4 py-2 rounded-full text-sm font-medium border border-white/15 bg-white/10 hover:bg-white/15 backdrop-blur-md transition cursor-pointer"
        >
          Open Workspace
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-8 pb-24 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border border-white/15 bg-white/5 backdrop-blur-md mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className={mutedText}>Distraction-free study sanctuary</span>
        </motion.div>

        {/* Large Digital Clock */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.08 }}
          className="mb-6"
        >
          <div className="font-mono-clock text-6xl sm:text-8xl font-semibold tracking-tight leading-none">
            {timeStr}
          </div>
          <p className={`mt-3 text-sm sm:text-base font-medium ${mutedText}`}>{dateStr}</p>
        </motion.div>

        {/* Motivational Quote */}
        <motion.blockquote
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18 }}
          className="max-w-2xl mx-auto mb-10"
        >
          <p className="font-serif-display italic text-2xl sm:text-4xl leading-snug tracking-tight">
            “{quote.text}”
          </p>
        </motion.blockquote>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28 }}
        >
          <button
            onClick={onStart}
            className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-semibold text-white shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.99] cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, var(--accent), #6366f1)',
              boxShadow: '0 14px 36px -10px var(--accent)',
            }}
          >
            <span>Start Focus Session</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      </main>

      {/* Features Section */}
      <section className="w-full max-w-6xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Everything you need for deep, calm work
          </h2>
          <p className={`mt-2 text-sm sm:text-base ${mutedText}`}>
            Zero accounts, zero clutter. Your workspace lives privately in your browser.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className={`p-6 rounded-2xl border backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 ${cardSurface}`}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold mb-1.5">{f.title}</h3>
                <p className={`text-sm leading-relaxed ${mutedText}`}>{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className={`w-full max-w-6xl mx-auto px-6 py-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${mutedText}`}>
        <div className="flex items-center gap-2">
          <BrandLogo className="w-5 h-5" />
          <span>FocusFlow — Crafted for calm, unhurried productivity.</span>
        </div>
        <div>All data saved locally in your browser · No tracking</div>
      </footer>
    </div>
  );
}
