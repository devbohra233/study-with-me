import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, Settings, Home, Image as ImageIcon, Eye, EyeOff } from 'lucide-react';
import BrandLogo from './BrandLogo';
import PomodoroCard from './PomodoroCard';
import SoundAndMusicPanel from './SoundAndMusicPanel';
import ProductivityPanel from './ProductivityPanel';
import SettingsModal from './SettingsModal';
import { POMODORO_PRESETS, SCENES, MUSIC_TRACKS } from '../data/constants';
import { audioEngine } from '../utils/audioEngine';

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function FocusWorkspace({ onBackHome, sceneId, onSelectScene, settings, onUpdateSettings }) {
  const isLightTheme = settings.theme === 'light' || sceneId === 'minimal-white';

  // Live Clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Pomodoro state
  const [presetId, setPresetId] = useState('25-5');
  const [customFocus, setCustomFocus] = useState(35);
  const [customBreak, setCustomBreak] = useState(7);
  const [mode, setMode] = useState('focus'); // 'focus' | 'break'
  const [isRunning, setIsRunning] = useState(false);

  const getDurations = useCallback(
    (pid = presetId, cf = customFocus, cb = customBreak) => {
      if (pid === 'custom') return { focus: cf * 60, break: cb * 60 };
      const found = POMODORO_PRESETS.find((p) => p.id === pid) || POMODORO_PRESETS[0];
      return { focus: found.focus * 60, break: found.break * 60 };
    },
    [presetId, customFocus, customBreak]
  );

  const [secondsLeft, setSecondsLeft] = useState(() => getDurations().focus);
  const totalSeconds = mode === 'focus' ? getDurations().focus : getDurations().break;

  // Stats
  const [stats, setStats] = useState(() =>
    loadLS('ff_stats', {
      todayMinutes: 0,
      completedSessions: 0,
      streak: 1,
      weeklyMinutes: 0,
    })
  );

  useEffect(() => {
    localStorage.setItem('ff_stats', JSON.stringify(stats));
  }, [stats]);

  // Timer tick
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Session finished
          audioEngine.playAlarm(settings.alarmSound);
          if (settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('RienvaStudy', {
              body: mode === 'focus' ? 'Focus session complete! Time for a break.' : 'Break finished! Ready to focus?',
            });
          }

          if (mode === 'focus') {
            const minsCompleted = Math.round(totalSeconds / 60);
            setStats((s) => ({
              ...s,
              todayMinutes: s.todayMinutes + minsCompleted,
              weeklyMinutes: s.weeklyMinutes + minsCompleted,
              completedSessions: s.completedSessions + 1,
            }));
            setMode('break');
            setIsRunning(settings.autoStartBreak);
            setFocusMode(false);
            return getDurations().break;
          } else {
            setMode('focus');
            setIsRunning(settings.autoStartFocus);
            setFocusMode(false);
            return getDurations().focus;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, mode, totalSeconds, settings, getDurations]);

  const handleSelectPreset = (pid) => {
    setIsRunning(false);
    setPresetId(pid);
    setMode('focus');
    setSecondsLeft(getDurations(pid, customFocus, customBreak).focus);
  };

  const handleUpdateCustom = (f, b) => {
    setCustomFocus(f);
    setCustomBreak(b);
    if (presetId === 'custom' && !isRunning) {
      setSecondsLeft((mode === 'focus' ? f : b) * 60);
    }
  };

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(mode === 'focus' ? getDurations().focus : getDurations().break);
  }, [mode, getDurations]);

  const handleSkipBreak = () => {
    setIsRunning(false);
    setMode('focus');
    setSecondsLeft(getDurations().focus);
  };

  // Focus Mode (persisted in Local Storage)
  const [focusMode, setFocusMode] = useState(() => loadLS('ff_focus_mode', false));
  useEffect(() => {
    localStorage.setItem('ff_focus_mode', JSON.stringify(focusMode));
  }, [focusMode]);

  // Show "Back to Dashboard" when mouse moves near top of screen in Focus Session
  const [showTopBack, setShowTopBack] = useState(false);
  useEffect(() => {
    if (!focusMode) {
      setShowTopBack(false);
      return;
    }
    const onMove = (e) => {
      setShowTopBack(e.clientY <= 90);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [focusMode]);

  const handleToggleTimer = useCallback(() => {
    setIsRunning((r) => {
      const next = !r;
      if (next) setFocusMode(true);
      return next;
    });
  }, []);

  // Fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsRunning((r) => !r);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFocusMode((f) => !f);
      } else if (e.key === 'Escape') {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReset, toggleFullscreen]);

  // Ambient & Music state
  const [ambientState, setAmbientState] = useState({});
  const handleToggleAmbient = (id) => {
    setAmbientState((prev) => {
      const curr = prev[id] || { active: false, volume: 0.5 };
      const nextActive = !curr.active;
      if (nextActive) audioEngine.startAmbient(id, curr.volume);
      else audioEngine.stopAmbient(id);
      return { ...prev, [id]: { ...curr, active: nextActive } };
    });
  };
  const handleAmbientVolume = (id, volume) => {
    setAmbientState((prev) => {
      const curr = prev[id] || { active: false, volume: 0.5 };
      if (curr.active) audioEngine.setAmbientVolume(id, volume);
      return { ...prev, [id]: { ...curr, volume } };
    });
  };

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicTrackIndex, setMusicTrackIndex] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [musicShuffle, setMusicShuffle] = useState(false);
  const [musicRepeat, setMusicRepeat] = useState(true);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      audioEngine.stopMusic();
      setMusicPlaying(false);
    } else {
      audioEngine.startMusic(MUSIC_TRACKS[musicTrackIndex], musicVolume);
      setMusicPlaying(true);
    }
  };
  const handleNextTrack = () => {
    const next = musicShuffle
      ? Math.floor(Math.random() * MUSIC_TRACKS.length)
      : (musicTrackIndex + 1) % MUSIC_TRACKS.length;
    setMusicTrackIndex(next);
    if (musicPlaying) audioEngine.startMusic(MUSIC_TRACKS[next], musicVolume);
  };
  const handlePrevTrack = () => {
    const prev = (musicTrackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    setMusicTrackIndex(prev);
    if (musicPlaying) audioEngine.startMusic(MUSIC_TRACKS[prev], musicVolume);
  };
  const handleMusicVolume = (v) => {
    setMusicVolume(v);
    audioEngine.setMusicVolume(v);
  };

  // Todos & Notes
  const [todos, setTodos] = useState(() => loadLS('ff_todos', []));
  useEffect(() => {
    localStorage.setItem('ff_todos', JSON.stringify(todos));
  }, [todos]);

  const [notes, setNotes] = useState(() => loadLS('ff_notes', ''));
  useEffect(() => {
    localStorage.setItem('ff_notes', JSON.stringify(notes));
  }, [notes]);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen flex flex-col max-w-7xl mx-auto px-4 sm:px-6 py-5"
    >
      <AnimatePresence mode="wait">
        {focusMode ? (
          <motion.div
            key="focus-mode"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed inset-0 z-30 flex flex-col items-center justify-center p-4"
          >
            {/* Top-center: Back to Dashboard (revealed when mouse moves to top) */}
            <button
              onClick={() => setFocusMode(false)}
              className={`fixed top-5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-black/45 text-slate-100 hover:bg-black/65 backdrop-blur-md transition-all duration-300 cursor-pointer ${
                showTopBack ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
              }`}
              title="Back to Dashboard (ESC)"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>

            {/* Centered Large Timer + Pause/Reset */}
            <PomodoroCard
              mode={mode}
              presetId={presetId}
              customFocus={customFocus}
              customBreak={customBreak}
              secondsLeft={secondsLeft}
              totalSeconds={totalSeconds}
              isRunning={isRunning}
              onSelectPreset={handleSelectPreset}
              onUpdateCustom={handleUpdateCustom}
              onToggleRun={handleToggleTimer}
              onReset={handleReset}
              onSkipBreak={handleSkipBreak}
              isLightTheme={isLightTheme}
              focusMode={true}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard-mode"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col flex-1"
          >
            {/* Top Bar */}
            <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={onBackHome}
                  className="flex items-center gap-2.5 hover:opacity-80 transition cursor-pointer"
                  title="Back to Landing Page"
                >
                  <BrandLogo className="w-8 h-8" />
                  <span className="font-semibold tracking-tight">RienvaStudy</span>
                </button>
                <span className="hidden sm:inline-block opacity-30">|</span>
                <div className="hidden sm:flex items-center gap-2 text-xs opacity-80">
                  <span className="font-mono-clock font-semibold text-sm">{timeStr}</span>
                  <span>·</span>
                  <span>{dateStr}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFocusMode(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium transition cursor-pointer"
                  title="Enter Focus Mode (F)"
                >
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">Focus Mode</span>
                </button>
                <button
                  onClick={onBackHome}
                  className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  title="Home"
                >
                  <Home className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  title="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setSettingsOpen(true)}
                  className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  title="Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Main 3-column Grid */}
            <main className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-start">
              {/* Left: Soundscapes & Music */}
              <div className="lg:col-span-4 order-2 lg:order-1">
                <SoundAndMusicPanel
                  ambientState={ambientState}
                  onToggleAmbient={handleToggleAmbient}
                  onAmbientVolume={handleAmbientVolume}
                  musicPlaying={musicPlaying}
                  musicTrackIndex={musicTrackIndex}
                  musicVolume={musicVolume}
                  musicShuffle={musicShuffle}
                  musicRepeat={musicRepeat}
                  onToggleMusic={handleToggleMusic}
                  onNextTrack={handleNextTrack}
                  onPrevTrack={handlePrevTrack}
                  onToggleShuffle={() => setMusicShuffle((s) => !s)}
                  onToggleRepeat={() => setMusicRepeat((r) => !r)}
                  onMusicVolume={handleMusicVolume}
                  isLightTheme={isLightTheme}
                />
              </div>

              {/* Center: Pomodoro + Scene Switcher */}
              <div className="lg:col-span-4 order-1 lg:order-2 space-y-5">
                <PomodoroCard
                  mode={mode}
                  presetId={presetId}
                  customFocus={customFocus}
                  customBreak={customBreak}
                  secondsLeft={secondsLeft}
                  totalSeconds={totalSeconds}
                  isRunning={isRunning}
                  onSelectPreset={handleSelectPreset}
                  onUpdateCustom={handleUpdateCustom}
                  onToggleRun={handleToggleTimer}
                  onReset={handleReset}
                  onSkipBreak={handleSkipBreak}
                  isLightTheme={isLightTheme}
                />

                {/* Background Scene Selector */}
                <div
                  className={`rounded-3xl border backdrop-blur-2xl p-4 ${
                    isLightTheme
                      ? 'bg-white/75 border-slate-200/80 text-slate-900 shadow-lg shadow-slate-900/5'
                      : 'bg-white/[0.05] border-white/10 text-slate-100 shadow-xl shadow-black/30'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold mb-3 opacity-80">
                    <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>Atmosphere Scene</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SCENES.map((s) => {
                      const active = sceneId === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => onSelectScene(s.id)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition cursor-pointer ${
                            active
                              ? 'text-white'
                              : isLightTheme
                              ? 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                          style={active ? { background: 'var(--accent)' } : undefined}
                        >
                          {s.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Stats, Todos, Notes */}
              <div className="lg:col-span-4 order-3">
                <ProductivityPanel
                  todos={todos}
                  onAddTodo={(text) => setTodos((prev) => [{ id: Date.now(), text, done: false }, ...prev])}
                  onToggleTodo={(id) =>
                    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
                  }
                  onDeleteTodo={(id) => setTodos((prev) => prev.filter((t) => t.id !== id))}
                  notes={notes}
                  onChangeNotes={setNotes}
                  onClearNotes={() => setNotes('')}
                  stats={stats}
                  isLightTheme={isLightTheme}
                />
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        sceneId={sceneId}
        onSelectScene={onSelectScene}
      />
    </motion.div>
  );
}
