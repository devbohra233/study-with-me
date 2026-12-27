import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Settings,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Volume2,
  Music,
  CloudRain,
  CloudLightning,
  Flame,
  Waves,
  Bird,
  Coffee,
  Wind,
  Radio,
  Image as ImageIcon,
} from 'lucide-react';
import BackgroundScene from './components/BackgroundScene';
import BrandLogo from './components/BrandLogo';
import SettingsModal from './components/SettingsModal';
import { AMBIENT_SOUNDS, MUSIC_TRACKS, SCENES } from './data/constants';
import { audioEngine } from './utils/audioEngine';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#818cf8',
  alarmSound: 'chime',
  notifications: false,
  autoStartBreak: false,
  autoStartFocus: false,
};

const TIMER_MODES = [
  { id: 'pomodoro', label: 'Pomodoro', minutes: 25 },
  { id: 'short', label: 'Short Break', minutes: 5 },
  { id: 'long', label: 'Long Break', minutes: 15 },
  { id: 'custom', label: 'Custom', minutes: 45 },
];

const SOUND_ICONS = {
  CloudRain,
  CloudLightning,
  Flame,
  Waves,
  Bird,
  Coffee,
  Wind,
  Radio,
};

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Persisted settings & scene
  const [sceneId, setSceneId] = useState(() => localStorage.getItem('ff_scene') || 'cozy-study');
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadLS('ff_settings', {}),
  }));
  const [customMinutes, setCustomMinutes] = useState(() => loadLS('ff_custom_mins', 45));

  // Timer state
  const [modeId, setModeId] = useState(() => localStorage.getItem('ff_timer_mode') || 'pomodoro');
  const getModeSeconds = useCallback(
    (id = modeId, custom = customMinutes) => {
      if (id === 'custom') return Math.max(1, custom) * 60;
      const found = TIMER_MODES.find((m) => m.id === id) || TIMER_MODES[0];
      return found.minutes * 60;
    },
    [modeId, customMinutes]
  );

  const [secondsLeft, setSecondsLeft] = useState(() => getModeSeconds());
  const [isRunning, setIsRunning] = useState(false);
  const [focusSession, setFocusSession] = useState(false);

  const totalSeconds = getModeSeconds();

  // Live clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('ff_scene', sceneId);
  }, [sceneId]);

  useEffect(() => {
    localStorage.setItem('ff_timer_mode', modeId);
  }, [modeId]);

  useEffect(() => {
    localStorage.setItem('ff_custom_mins', JSON.stringify(customMinutes));
  }, [customMinutes]);

  useEffect(() => {
    localStorage.setItem('ff_settings', JSON.stringify(settings));
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.documentElement.style.setProperty('--accent-soft', `${settings.accent}28`);
  }, [settings]);

  // Select mode helper
  const handleSelectMode = useCallback(
    (id) => {
      setIsRunning(false);
      setModeId(id);
      setSecondsLeft(getModeSeconds(id, customMinutes));
    },
    [customMinutes, getModeSeconds]
  );

  // Skip to next mode
  const handleSkip = useCallback(() => {
    const nextMode = modeId === 'pomodoro' || modeId === 'custom' ? 'short' : 'pomodoro';
    setIsRunning(false);
    setFocusSession(false);
    setModeId(nextMode);
    setSecondsLeft(getModeSeconds(nextMode, customMinutes));
  }, [modeId, customMinutes, getModeSeconds]);

  // Reset timer
  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(getModeSeconds(modeId, customMinutes));
  }, [modeId, customMinutes, getModeSeconds]);

  // Start / Pause toggle (START enters Focus Session)
  const handleToggleStart = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        setFocusSession(true);
      }
      return next;
    });
  }, []);

  // Timer tick
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          audioEngine.playAlarm(settings.alarmSound);
          if (
            settings.notifications &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification('FocusFlow', {
              body:
                modeId === 'pomodoro' || modeId === 'custom'
                  ? 'Focus session complete! Time for a break.'
                  : 'Break finished! Ready to focus again?',
            });
          }

          const isFocus = modeId === 'pomodoro' || modeId === 'custom';
          const nextMode = isFocus ? 'short' : 'pomodoro';
          const autoNext = isFocus ? settings.autoStartBreak : settings.autoStartFocus;

          setModeId(nextMode);
          setIsRunning(autoNext);
          if (!autoNext) {
            setFocusSession(false);
          }
          return getModeSeconds(nextMode, customMinutes);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, modeId, settings, customMinutes, getModeSeconds]);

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

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleStart();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'Escape') {
        setFocusSession(false);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleStart, handleReset, toggleFullscreen]);

  // Music & Ambient Sounds
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicIndex, setMusicIndex] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [musicShuffle, setMusicShuffle] = useState(false);
  const [musicRepeat, setMusicRepeat] = useState(true);
  const [ambientState, setAmbientState] = useState({});

  const toggleMusic = () => {
    if (musicPlaying) {
      audioEngine.stopMusic();
      setMusicPlaying(false);
    } else {
      audioEngine.startMusic(MUSIC_TRACKS[musicIndex], musicVolume);
      setMusicPlaying(true);
    }
  };

  const nextTrack = () => {
    const next = musicShuffle
      ? Math.floor(Math.random() * MUSIC_TRACKS.length)
      : (musicIndex + 1) % MUSIC_TRACKS.length;
    setMusicIndex(next);
    if (musicPlaying) audioEngine.startMusic(MUSIC_TRACKS[next], musicVolume);
  };

  const prevTrack = () => {
    const prev = (musicIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    setMusicIndex(prev);
    if (musicPlaying) audioEngine.startMusic(MUSIC_TRACKS[prev], musicVolume);
  };

  const handleMusicVolume = (v) => {
    setMusicVolume(v);
    audioEngine.setMusicVolume(v);
  };

  const toggleAmbient = (id) => {
    setAmbientState((prev) => {
      const curr = prev[id] || { active: false, volume: 0.5 };
      const nextActive = !curr.active;
      if (nextActive) audioEngine.startAmbient(id, curr.volume);
      else audioEngine.stopAmbient(id);
      return { ...prev, [id]: { ...curr, active: nextActive } };
    });
  };

  const setAmbientVol = (id, volume) => {
    setAmbientState((prev) => {
      const curr = prev[id] || { active: false, volume: 0.5 };
      if (curr.active) audioEngine.setAmbientVolume(id, volume);
      return { ...prev, [id]: { ...curr, volume } };
    });
  };

  const [settingsOpen, setSettingsOpen] = useState(false);

  const isLightTheme = settings.theme === 'light' || sceneId === 'minimal-white';
  const glassCard = isLightTheme
    ? 'bg-white/65 border-slate-900/10 text-slate-900 shadow-xl shadow-slate-900/5'
    : 'bg-black/35 border-white/12 text-slate-100 shadow-2xl shadow-black/40';
  const subtleBtn = isLightTheme
    ? 'bg-slate-900/5 border-slate-900/10 hover:bg-slate-900/10 text-slate-800'
    : 'bg-white/8 border-white/12 hover:bg-white/15 text-slate-100';
  const mutedText = isLightTheme ? 'text-slate-600' : 'text-slate-300/75';

  // Timer math
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const clockStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const track = MUSIC_TRACKS[musicIndex] || MUSIC_TRACKS[0];

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div
      className={`min-h-screen w-full relative overflow-x-hidden transition-colors duration-500 ${
        isLightTheme ? 'text-slate-900' : 'text-slate-100'
      }`}
    >
      {/* Fullscreen Animated Background */}
      <BackgroundScene
        sceneId={sceneId}
        isLightTheme={settings.theme === 'light'}
        blurred={focusSession}
      />

      <AnimatePresence mode="wait">
        {focusSession ? (
          /* ════════════════ FOCUS SESSION VIEW ════════════════ */
          <motion.div
            key="focus-session"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed inset-0 z-30 flex flex-col items-center justify-center px-4"
          >
            {/* Scaled Circular Timer */}
            <motion.div
              animate={{ scale: 1.12 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center"
            >
              <svg className="w-full h-full -rotate-90 drop-shadow-2xl" viewBox="0 0 300 300">
                <circle
                  cx="150"
                  cy="150"
                  r={radius}
                  fill="rgba(0,0,0,0.18)"
                  stroke={isLightTheme ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.12)'}
                  strokeWidth="7"
                />
                <circle
                  cx="150"
                  cy="150"
                  r={radius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.7s ease' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-mono-clock text-6xl sm:text-7xl font-semibold tracking-tight ${
                    isLightTheme ? 'text-slate-900' : 'text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  {mins}:{secs}
                </span>
              </div>
            </motion.div>

            {/* ONLY Pause & Reset */}
            <div className="flex items-center gap-4 mt-14">
              <button
                onClick={handleToggleStart}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-full text-white font-semibold text-sm sm:text-base shadow-xl transition hover:scale-105 active:scale-95 cursor-pointer"
                style={{
                  background: 'var(--accent)',
                  boxShadow: '0 12px 32px -8px var(--accent)',
                }}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Pause' : 'Resume'}</span>
              </button>

              <button
                onClick={handleReset}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-full border backdrop-blur-xl font-medium text-sm sm:text-base transition hover:scale-105 active:scale-95 cursor-pointer ${subtleBtn}`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* ════════════════ NORMAL WORKSPACE VIEW ════════════════ */
          <motion.div
            key="normal-workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen flex flex-col"
          >
            {/* Top Bar */}
            <header className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BrandLogo className="w-9 h-9" />
                <span className="text-lg font-semibold tracking-tight">FocusFlow</span>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div
                  className={`hidden sm:flex items-center px-3.5 py-2 rounded-full border backdrop-blur-xl font-mono-clock text-xs sm:text-sm font-medium ${glassCard}`}
                >
                  {clockStr}
                </div>

                <button
                  onClick={() =>
                    handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                  }
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Toggle Theme"
                  aria-label="Toggle Theme"
                >
                  {settings.theme === 'dark' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>

                <button
                  onClick={toggleFullscreen}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Fullscreen (F)"
                  aria-label="Fullscreen"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  onClick={() => setSettingsOpen(true)}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Settings"
                  aria-label="Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Main 3-Column Vertically Centered Section */}
            <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* LEFT SIDE PANEL: Music + Ambient Sounds + Volume */}
              <motion.aside
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-3 order-2 lg:order-1 space-y-4"
              >
                {/* Music Card */}
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  <div className="flex items-center gap-2.5 mb-3">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <Music className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{track.title}</div>
                      <div className={`text-[11px] truncate ${mutedText}`}>{track.artist}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 mb-3">
                    <button
                      onClick={() => setMusicShuffle((s) => !s)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        musicShuffle
                          ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title="Shuffle"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={prevTrack}
                      className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                      aria-label="Previous track"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      onClick={toggleMusic}
                      className="p-2.5 rounded-full text-white shadow-md transition hover:scale-105 cursor-pointer"
                      style={{ background: 'var(--accent)' }}
                      aria-label={musicPlaying ? 'Pause music' : 'Play music'}
                    >
                      {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={nextTrack}
                      className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                      aria-label="Next track"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setMusicRepeat((r) => !r)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        musicRepeat
                          ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title="Repeat"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Volume2 className={`w-3.5 h-3.5 shrink-0 ${mutedText}`} />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={musicVolume}
                      onChange={(e) => handleMusicVolume(parseFloat(e.target.value))}
                      className="focus-slider w-full"
                      aria-label="Music volume"
                    />
                  </div>
                </div>

                {/* Ambient Sounds Card */}
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-3 opacity-75">
                    Ambient Sounds
                  </div>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {AMBIENT_SOUNDS.map((sound) => {
                      const Icon = SOUND_ICONS[sound.icon] || Radio;
                      const st = ambientState[sound.id] || { active: false, volume: 0.5 };
                      return (
                        <div key={sound.id} className="flex items-center gap-2.5">
                          <button
                            onClick={() => toggleAmbient(sound.id)}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
                              st.active ? 'text-white' : subtleBtn
                            }`}
                            style={st.active ? { background: 'var(--accent)' } : undefined}
                            aria-label={`${st.active ? 'Pause' : 'Play'} ${sound.name}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-medium w-20 truncate">{sound.name}</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={st.volume}
                            onChange={(e) => setAmbientVol(sound.id, parseFloat(e.target.value))}
                            className="focus-slider flex-1"
                            aria-label={`${sound.name} volume`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>

              {/* CENTER: Large Circular Pomodoro Timer */}
              <motion.section
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center py-4"
              >
                {/* Mode Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                  {TIMER_MODES.map((m) => {
                    const active = modeId === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleSelectMode(m.id)}
                        className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border backdrop-blur-xl transition hover:scale-[1.03] cursor-pointer ${
                          active ? 'text-white border-transparent shadow-lg' : subtleBtn
                        }`}
                        style={active ? { background: 'var(--accent)' } : undefined}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Timer Input */}
                {modeId === 'custom' && (
                  <div className={`flex items-center gap-2.5 mb-5 px-4 py-2 rounded-full border backdrop-blur-xl text-xs ${glassCard}`}>
                    <span className={mutedText}>Minutes</span>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={customMinutes}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(180, Number(e.target.value) || 1));
                        setCustomMinutes(val);
                        if (!isRunning) setSecondsLeft(val * 60);
                      }}
                      className="w-14 px-2 py-1 rounded-lg bg-black/20 border border-white/15 text-center font-mono-clock outline-none"
                    />
                  </div>
                )}

                {/* Large Circular Progress Timer */}
                <div className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center my-1">
                  <svg className="w-full h-full -rotate-90 drop-shadow-2xl" viewBox="0 0 300 300">
                    <circle
                      cx="150"
                      cy="150"
                      r={radius}
                      fill={isLightTheme ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.28)'}
                      stroke={isLightTheme ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.1)'}
                      strokeWidth="8"
                    />
                    <circle
                      cx="150"
                      cy="150"
                      r={radius}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      style={{ transition: 'stroke-dashoffset 0.7s ease' }}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-2 px-3 py-0.5 rounded-full"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {modeId === 'short'
                        ? 'Short Break'
                        : modeId === 'long'
                        ? 'Long Break'
                        : 'Focus'}
                    </span>
                    <div className="font-mono-clock text-6xl sm:text-7xl font-semibold tracking-tight leading-none">
                      {mins}:{secs}
                    </div>
                  </div>
                </div>

                {/* Controls: Start / Pause, Reset, Skip */}
                <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
                  <button
                    onClick={handleReset}
                    title="Reset (R)"
                    className={`flex items-center gap-2 px-5 py-3 rounded-full border backdrop-blur-xl text-sm font-medium transition hover:scale-105 active:scale-95 cursor-pointer ${subtleBtn}`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>

                  <button
                    onClick={handleToggleStart}
                    title="Start / Pause (Space)"
                    className="flex items-center gap-2.5 px-9 py-3.5 rounded-full text-white font-semibold text-sm sm:text-base shadow-xl transition hover:scale-105 active:scale-95 cursor-pointer"
                    style={{
                      background: 'var(--accent)',
                      boxShadow: '0 14px 36px -10px var(--accent)',
                    }}
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isRunning ? 'Pause' : 'Start'}</span>
                  </button>

                  <button
                    onClick={handleSkip}
                    title="Skip to next phase"
                    className={`flex items-center gap-2 px-5 py-3 rounded-full border backdrop-blur-xl text-sm font-medium transition hover:scale-105 active:scale-95 cursor-pointer ${subtleBtn}`}
                  >
                    <span>Skip</span>
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>

              {/* RIGHT SIDE PANEL: Background Selector */}
              <motion.aside
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-3 order-3"
              >
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-3 opacity-75">
                    <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>Backgrounds</span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 max-h-[26rem] overflow-y-auto pr-1">
                    {SCENES.map((s) => {
                      const active = sceneId === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => setSceneId(s.id)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-left text-xs font-medium transition hover:scale-[1.01] cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm'
                              : subtleBtn
                          }`}
                        >
                          <span className="truncate">{s.name}</span>
                          <span className={`hidden sm:inline text-[10px] opacity-60 ml-2 shrink-0`}>
                            {s.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        sceneId={sceneId}
        onSelectScene={setSceneId}
      />
    </div>
  );
}
