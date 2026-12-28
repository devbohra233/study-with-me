import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Headphones,
  Volume2,
  Sparkles,
  FileText,
  BarChart3,
  Smartphone,
  EyeOff,
  Flame,
  Star,
  X,
  CheckCircle2,
  LogIn,
  UserPlus,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const FEATURES = [
  { icon: Sparkles, title: 'Beautiful Study Environment', desc: '48 curated themes spanning study spaces, nature, cities, weather, and calm retreats.' },
  { icon: Clock, title: 'Pomodoro Timer', desc: 'Pomodoro (25/5), Deep Work (50/10), 90-minute sessions, and custom intervals.' },
  { icon: Headphones, title: 'Relaxing Music', desc: '20 built-in royalty-free instrumental playlists with shuffle, repeat, and volume.' },
  { icon: Volume2, title: 'Ambient Sounds', desc: 'Layer 20 procedural soundscapes like rain, fireplace, café, and brown noise.' },
  { icon: EyeOff, title: 'Focus Mode', desc: 'One click hides distractions and smoothly scales your timer over a blurred scene.' },
  { icon: FileText, title: 'Personal Notes', desc: 'Write Markdown notes with live preview, auto-save, and one-click TXT export.' },
  { icon: BarChart3, title: 'Productivity Tracking', desc: 'Track today, weekly, and monthly focus time, streaks, graphs, and heatmaps.' },
  { icon: Smartphone, title: 'Responsive Design', desc: 'Crafted to feel effortless on desktop, tablet, and mobile with PWA support.' },
];

const DEMO_STUDENTS = [
  {
    name: 'Dev Bohra',
    course: 'B.Tech',
    studying: 'Full Stack Web Development',
    time: '4h 20m',
    streak: '18 Days',
    progress: 82,
    gradient: 'from-indigo-500 to-sky-400',
  },
  {
    name: 'Ruhi Singh',
    course: 'BCA in Cyber Security',
    studying: 'Network Security',
    time: '3h 45m',
    streak: '12 Days',
    progress: 72,
    gradient: 'from-rose-500 to-amber-400',
  },
  {
    name: 'Aarav Sharma',
    course: 'MBBS',
    studying: 'Human Anatomy',
    time: '5h 10m',
    streak: null,
    progress: 88,
    gradient: 'from-emerald-500 to-teal-400',
  },
  {
    name: 'Priya Verma',
    course: 'CA Foundation',
    studying: 'Accounting Principles',
    time: '2h 55m',
    streak: null,
    progress: 58,
    gradient: 'from-violet-500 to-fuchsia-400',
  },
  {
    name: 'Arjun Patel',
    course: 'UPSC Preparation',
    studying: 'Indian Polity & History',
    time: '6h 30m',
    streak: null,
    progress: 96,
    gradient: 'from-amber-500 to-orange-400',
  },
  {
    name: 'Neha Gupta',
    course: 'B.Sc Computer Science',
    studying: 'Data Structures',
    time: '3h 25m',
    streak: null,
    progress: 68,
    gradient: 'from-sky-500 to-indigo-400',
  },
  {
    name: 'Aditya Kumar',
    course: 'JEE Preparation',
    studying: 'Physics & Calculus',
    time: '5h 40m',
    streak: null,
    progress: 90,
    gradient: 'from-teal-500 to-emerald-400',
  },
  {
    name: 'Ananya Roy',
    course: 'Graphic Design',
    studying: 'Typography & Layout',
    time: '4h 05m',
    streak: null,
    progress: 78,
    gradient: 'from-pink-500 to-rose-400',
  },
];

const TESTIMONIALS = [
  {
    quote: 'RienvaStudy helped me build a daily study routine.',
    author: 'Dev Bohra',
  },
  {
    quote: 'The relaxing backgrounds make studying enjoyable.',
    author: 'Ruhi Singh',
  },
  {
    quote: 'Simple, clean, and keeps me focused.',
    author: 'Aarav Sharma',
  },
];

export default function LandingPage({ onEnter, onOpenPricing, isLightTheme = false }) {
  const [authModal, setAuthModal] = useState(null); // 'login' | 'signup' | null
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const displayName = nameInput.trim() || emailInput.split('@')[0] || 'Student';
    localStorage.setItem('ff_user', JSON.stringify({ name: displayName, demo: true }));
    setAuthModal(null);
    onEnter();
  };

  const cardSurface = isLightTheme
    ? 'bg-white/72 border-slate-900/10 text-slate-900 shadow-lg shadow-slate-900/5'
    : 'bg-black/38 border-white/12 text-slate-100 shadow-2xl shadow-black/35';
  const mutedText = isLightTheme ? 'text-slate-600' : 'text-slate-300/80';
  const subtleBtn = isLightTheme
    ? 'bg-slate-900/5 border-slate-900/12 hover:bg-slate-900/10 text-slate-900'
    : 'bg-white/10 border-white/15 hover:bg-white/18 text-white';

  return (
    <div className="min-h-screen flex flex-col scroll-smooth">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-9 h-9" />
          <span className="text-lg font-semibold tracking-tight">RienvaStudy</span>
        </div>
        <nav className={`hidden md:flex items-center gap-6 text-sm ${mutedText}`}>
          <a href="#about" className="hover:text-white transition">About</a>
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#community" className="hover:text-white transition">Community</a>
          <a href="#testimonials" className="hover:text-white transition">Testimonials</a>
          <button onClick={onOpenPricing} className="hover:text-white transition cursor-pointer">
            Pricing
          </button>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModal('login')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border backdrop-blur-md transition cursor-pointer ${subtleBtn}`}
          >
            Login
          </button>
          <button
            onClick={onEnter}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white transition hover:scale-105 cursor-pointer"
            style={{ background: 'var(--accent)' }}
          >
            Continue as Guest
          </button>
        </div>
      </header>

      {/* Hero / Welcome Section */}
      <section className="w-full max-w-4xl mx-auto px-6 pt-16 pb-24 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <BrandLogo className="w-16 h-16 mx-auto drop-shadow-2xl" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight mb-5"
        >
          Welcome to <span style={{ color: 'var(--accent)' }}>RienvaStudy</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className={`text-base sm:text-xl max-w-2xl mb-10 leading-relaxed ${mutedText}`}
        >
          Join thousands of students building better study habits with RienvaStudy.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={onEnter}
            className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white shadow-xl transition hover:scale-105 cursor-pointer"
            style={{ background: 'var(--accent)', boxShadow: '0 14px 36px -10px var(--accent)' }}
          >
            <span>Continue as Guest</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => setAuthModal('login')}
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-medium border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </button>

          <button
            onClick={() => setAuthModal('signup')}
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-medium border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up</span>
          </button>
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="w-full max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className={`rounded-3xl border backdrop-blur-2xl p-8 sm:p-10 ${cardSurface}`}
        >
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-4">
            About RienvaStudy
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed mb-6 ${mutedText}`}>
            RienvaStudy is a calm, distraction-free study sanctuary built around the proven Pomodoro technique.
            Whether you are preparing for exams, coding, researching, or doing deep creative work, RienvaStudy
            pairs relaxing atmospheres with procedural soundscapes to help you enter flow effortlessly.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              'Helps students stay focused using the Pomodoro technique',
              'Relaxing backgrounds and ambient sounds improve concentration',
              'Designed for students, developers, researchers, and professionals',
              'Supports distraction-free fullscreen study sessions',
              'Works seamlessly on desktop, tablet, and mobile',
              'Zero clutter — your tasks, notes, and stats stay local',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                <span className={mutedText}>{point}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Why Choose RienvaStudy */}
      <section id="features" className="w-full max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Why Choose RienvaStudy</h2>
          <p className={`mt-2 text-sm sm:text-base ${mutedText}`}>
            Thoughtful tools designed to keep your mind calm and your work moving forward.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                className={`p-5 rounded-2xl border backdrop-blur-2xl transition hover:-translate-y-1 ${cardSurface}`}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center mb-3.5"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold mb-1">{f.title}</h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Community Section — Demo / Sample Profiles */}
      <section id="community" className="w-full max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <span
            className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider mb-3"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Demo Community · Sample Students
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Students Studying Today
          </h2>
          <p className={`mt-2 text-xs sm:text-sm ${mutedText}`}>
            Sample public profiles displayed for demonstration purposes only (no real accounts or backend).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_STUDENTS.map((s, idx) => {
            const initials = s.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2);
            return (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                className={`p-5 rounded-2xl border backdrop-blur-2xl flex flex-col gap-3 ${cardSurface}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${s.gradient} flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-md`}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{s.name}</div>
                    <div className={`text-[11px] truncate ${mutedText}`}>{s.course}</div>
                  </div>
                </div>

                {s.studying && (
                  <div className={`text-xs truncate ${mutedText}`}>
                    Studying: <span className="font-medium text-white/90">{s.studying}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="inline-flex items-center gap-1 font-mono-clock font-semibold">
                    <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    {s.time}
                  </span>
                  {s.streak && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-medium">
                      <Flame className="w-3.5 h-3.5" />
                      {s.streak}
                    </span>
                  )}
                </div>

                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${s.progress}%`, background: 'var(--accent)' }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="w-full max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">What Students Say</h2>
          <p className={`mt-1.5 text-xs ${mutedText}`}>Sample testimonials (demo content)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={t.author}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className={`p-6 rounded-2xl border backdrop-blur-2xl flex flex-col justify-between gap-4 ${cardSurface}`}
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed italic">“{t.quote}”</p>
              </div>
              <div className={`text-xs font-semibold ${mutedText}`}>— {t.author}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={`w-full max-w-6xl mx-auto px-6 py-10 mt-8 border-t border-white/10 text-xs ${mutedText}`}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-6 h-6" />
            <span className="font-semibold text-sm">RienvaStudy</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a href="#about" className="hover:text-white transition">About</a>
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Privacy Policy</a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Terms</a>
            <a href="#contact" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Contact</a>
            <a href="#support" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Support</a>
          </div>
          <div>© {new Date().getFullYear()} RienvaStudy</div>
        </div>
      </footer>

      {/* Demo Login / Sign Up Modal */}
      <AnimatePresence>
        {authModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
            onClick={() => setAuthModal(null)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAuthSubmit}
              className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#11141d] text-slate-100 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {authModal === 'signup' ? 'Create Account (Demo)' : 'Login (Demo)'}
                </h3>
                <button
                  type="button"
                  onClick={() => setAuthModal(null)}
                  className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Local demo only — no backend required. Enter a name or continue as guest.
              </p>

              {authModal === 'signup' && (
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm outline-none focus:border-[var(--accent)]"
                />
              )}
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Email address"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm outline-none focus:border-[var(--accent)]"
              />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Password"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm outline-none focus:border-[var(--accent)]"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-95 cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                {authModal === 'signup' ? 'Sign Up & Enter' : 'Login & Enter'}
              </button>

              <button
                type="button"
                onClick={onEnter}
                className="w-full py-2 rounded-xl text-xs text-slate-400 hover:text-white transition cursor-pointer"
              >
                Skip and Continue as Guest
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
