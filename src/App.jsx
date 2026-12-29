import React, { useEffect, useState, useCallback, useRef, lazy, Suspense } from 'react';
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
  CloudDrizzle,
  CloudLightning,
  Flame,
  Waves,
  Droplets,
  Droplet,
  Bird,
  Bug,
  Coffee,
  BookOpen,
  TrainFront,
  Plane,
  Wind,
  Keyboard,
  Radio,
  AudioLines,
  Activity,
  Fan,
  Clock,
  Heart,
  Lock,
  Crown,
  User,
  Search,
  Video,
  Image as ImageIcon,
  ListChecks,
  FileText,
  BarChart3,
  PictureInPicture2,
  Download,
} from 'lucide-react';
import BackgroundScene from './components/BackgroundScene';
import BrandLogo from './components/BrandLogo';
import LandingPage from './components/LandingPage';
import PricingPage from './components/PricingPage';
import CheckoutModal from './components/CheckoutModal';
import AccountModal from './components/AccountModal';
import AdminPanel from './components/AdminPanel';
import FloatingMusicPlayer from './components/FloatingMusicPlayer';
import SettingsModal from './components/SettingsModal';
const ScreenStudio = lazy(() => import('./components/ScreenStudio'));
import { hasPlanAccess } from './data/plans';
import TodoPanel from './components/TodoPanel';
import NotesPanel from './components/NotesPanel';
import StatsPanel from './components/StatsPanel';
import {
  AMBIENT_SOUNDS,
  FONT_OPTIONS,
  MUSIC_TRACKS,
  QUOTES,
  SCENE_CATEGORIES,
  SCENES,
  TIMER_MODES,
} from './data/constants';
import { audioEngine } from './utils/audioEngine';
import {
  initNativeApp,
  setImmersiveMode,
  setScreenKeepAwake,
  notifySessionComplete,
} from './utils/nativeBridge';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#818cf8',
  fontId: 'jakarta',
  clockFormat: '24',
  blurAmount: 0,
  dailyGoal: 4,
  alarmSound: 'chime',
  notifications: false,
  autoStartBreak: false,
  autoStartFocus: false,
};

const SOUND_ICONS = {
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  Waves,
  Droplets,
  Droplet,
  Flame,
  Wind,
  Bird,
  Bug,
  Keyboard,
  Coffee,
  BookOpen,
  TrainFront,
  Plane,
  Radio,
  AudioLines,
  Activity,
  Fan,
  Clock,
};

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getGreeting(hour) {
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function getDailyQuote() {
  const dayIndex = Math.floor(Date.now() / 86400000) % QUOTES.length;
  return QUOTES[dayIndex];
}

export default function App() {
  // Freemium SaaS state (persisted locally for demo)
  const [currentPlan, setCurrentPlan] = useState(() => localStorage.getItem('ff_plan') || 'free');
  const [subStatus, setSubStatus] = useState(() => localStorage.getItem('ff_sub_status') || 'active');
  const [invoices, setInvoices] = useState(() => loadLS('ff_invoices', []));
  const [showPricing, setShowPricing] = useState(false);
  const [checkoutState, setCheckoutState] = useState(null); // { plan, billing } | null
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [musicSearchOpen, setMusicSearchOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  useEffect(() => localStorage.setItem('ff_plan', currentPlan), [currentPlan]);
  useEffect(() => localStorage.setItem('ff_sub_status', subStatus), [subStatus]);
  useEffect(() => localStorage.setItem('ff_invoices', JSON.stringify(invoices)), [invoices]);

  const isPro = hasPlanAccess(currentPlan, 'pro');
  const isPlus = hasPlanAccess(currentPlan, 'plus');

  const handleCheckoutComplete = (invoice) => {
    setCurrentPlan(invoice.planId);
    setSubStatus('active');
    setInvoices((prev) => [invoice, ...prev]);
    setCheckoutState(null);
    setShowPricing(false);
  };

  // Loading splash screen & Welcome Landing Page gate
  const [booting, setBooting] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 750);
    return () => clearTimeout(t);
  }, []);

  // Persisted settings & scene
  const [sceneId, setSceneId] = useState(() => localStorage.getItem('ff_scene') || 'cozy-study');
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadLS('ff_settings', {}),
  }));
  const [customMinutes, setCustomMinutes] = useState(() => loadLS('ff_custom_mins', 35));

  // Favorites & filters (persisted in Local Storage)
  const [favScenes, setFavScenes] = useState(() => loadLS('ff_fav_scenes', []));
  const [favMusic, setFavMusic] = useState(() => loadLS('ff_fav_music', []));
  const [favSounds, setFavSounds] = useState(() => loadLS('ff_fav_sounds', []));
  const [sceneCategory, setSceneCategory] = useState('All');
  const [soundFavOnly, setSoundFavOnly] = useState(false);
  const [motionMode, setMotionMode] = useState(() => localStorage.getItem('ff_motion_mode') || 'animated');

  useEffect(() => localStorage.setItem('ff_fav_scenes', JSON.stringify(favScenes)), [favScenes]);
  useEffect(() => localStorage.setItem('ff_fav_music', JSON.stringify(favMusic)), [favMusic]);
  useEffect(() => localStorage.setItem('ff_fav_sounds', JSON.stringify(favSounds)), [favSounds]);
  useEffect(() => localStorage.setItem('ff_motion_mode', motionMode), [motionMode]);

  const toggleFav = (setter, id) => {
    setter((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Productivity state
  const [todos, setTodos] = useState(() => loadLS('ff_todos', []));
  const [notes, setNotes] = useState(() => loadLS('ff_notes', ''));
  const [history, setHistory] = useState(() => loadLS('ff_history', {}));
  const [rightTab, setRightTab] = useState('scenes'); // 'scenes' | 'tasks' | 'notes' | 'stats'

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
  const [focusMode, setFocusMode] = useState(false);
  const totalSeconds = getModeSeconds();

  // Live clock & daily quote
  const [now, setNow] = useState(() => new Date());
  const [quote] = useState(() => getDailyQuote());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // PWA install prompt
  const [installPrompt, setInstallPrompt] = useState(null);
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Persist everything to Local Storage
  useEffect(() => localStorage.setItem('ff_scene', sceneId), [sceneId]);
  useEffect(() => localStorage.setItem('ff_timer_mode', modeId), [modeId]);
  useEffect(() => localStorage.setItem('ff_custom_mins', JSON.stringify(customMinutes)), [customMinutes]);
  useEffect(() => localStorage.setItem('ff_todos', JSON.stringify(todos)), [todos]);
  useEffect(() => localStorage.setItem('ff_notes', JSON.stringify(notes)), [notes]);
  useEffect(() => localStorage.setItem('ff_history', JSON.stringify(history)), [history]);

  useEffect(() => {
    localStorage.setItem('ff_settings', JSON.stringify(settings));
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.documentElement.style.setProperty('--accent-soft', `${settings.accent}28`);
    const font = FONT_OPTIONS.find((f) => f.id === settings.fontId) || FONT_OPTIONS[0];
    document.body.style.fontFamily = font.family;
  }, [settings]);

  // Focus Mode mouse inactivity auto-hide
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideRef = useRef(null);
  useEffect(() => {
    if (!focusMode) return;
    const reveal = () => {
      setControlsVisible(true);
      if (hideRef.current) clearTimeout(hideRef.current);
      hideRef.current = setTimeout(() => setControlsVisible(false), 3000);
    };
    reveal();
    window.addEventListener('mousemove', reveal, { passive: true });
    window.addEventListener('touchstart', reveal, { passive: true });
    return () => {
      if (hideRef.current) clearTimeout(hideRef.current);
      window.removeEventListener('mousemove', reveal);
      window.removeEventListener('touchstart', reveal);
    };
  }, [focusMode]);

  // Record session into history
  const recordSession = useCallback((mins) => {
    const key = getTodayKey();
    setHistory((prev) => {
      const existing = prev[key] || { minutes: 0, sessions: 0 };
      return {
        ...prev,
        [key]: {
          minutes: existing.minutes + mins,
          sessions: existing.sessions + 1,
        },
      };
    });
  }, []);

  // Mode controls
  const handleSelectMode = useCallback(
    (id) => {
      setIsRunning(false);
      setModeId(id);
      setSecondsLeft(getModeSeconds(id, customMinutes));
    },
    [customMinutes, getModeSeconds]
  );

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(getModeSeconds(modeId, customMinutes));
  }, [modeId, customMinutes, getModeSeconds]);

  const handleSkip = useCallback(() => {
    const nextMode = modeId === 'short' ? 'pomodoro' : 'short';
    setIsRunning(false);
    setFocusMode(false);
    setModeId(nextMode);
    setSecondsLeft(getModeSeconds(nextMode, customMinutes));
  }, [modeId, customMinutes, getModeSeconds]);

  const handleToggleStart = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) setFocusMode(true);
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
          const isBreak = modeId === 'short';
          if (!isBreak) {
            recordSession(Math.max(1, Math.round(totalSeconds / 60)));
          }
          if (settings.notifications) {
            notifySessionComplete(
              'RienvaStudy',
              isBreak ? 'Break finished! Ready to focus?' : 'Focus session complete! Great work.'
            );
          }
          const nextMode = isBreak ? 'pomodoro' : 'short';
          const autoGo = isBreak ? settings.autoStartFocus : settings.autoStartBreak;
          setModeId(nextMode);
          setIsRunning(autoGo);
          if (!autoGo) setFocusMode(false);
          return getModeSeconds(nextMode, customMinutes);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, modeId, totalSeconds, settings, customMinutes, getModeSeconds, recordSession]);

  // Native Android lifecycle: status bar, splash screen, keep-awake during focus sessions
  useEffect(() => {
    initNativeApp();
  }, []);

  useEffect(() => {
    setScreenKeepAwake(isRunning || focusMode);
  }, [isRunning, focusMode]);

  useEffect(() => {
    setImmersiveMode(focusMode || isFullscreen);
  }, [focusMode, isFullscreen]);

  // Picture-in-Picture Floating Timer
  const pipRef = useRef(null);
  const openPiP = async () => {
    if ('documentPictureInPicture' in window) {
      try {
        if (pipRef.current && !pipRef.current.closed) {
          pipRef.current.close();
          pipRef.current = null;
          return;
        }
        const pipWin = await window.documentPictureInPicture.requestWindow({ width: 220, height: 110 });
        pipWin.document.body.style.cssText =
          'margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;background:#0b0d12;color:#f8fafc;font-family:monospace;';
        const el = pipWin.document.createElement('div');
        el.id = 'ff-pip-time';
        el.style.cssText = 'font-size:2.4rem;font-weight:700;letter-spacing:0.04em;';
        el.textContent = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
        const label = pipWin.document.createElement('div');
        label.style.cssText = 'font-size:0.7rem;opacity:0.65;margin-top:4px;font-family:sans-serif;text-transform:uppercase;letter-spacing:0.15em;';
        label.textContent = modeId === 'short' ? 'Break' : 'RienvaStudy';
        pipWin.document.body.appendChild(el);
        pipWin.document.body.appendChild(label);
        pipRef.current = pipWin;
      } catch {}
    } else {
      window.open('', 'RienvaStudyTimer', 'width=240,height=120');
    }
  };

  useEffect(() => {
    if (pipRef.current && !pipRef.current.closed) {
      const el = pipRef.current.document.getElementById('ff-pip-time');
      if (el) {
        el.textContent = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
      }
    }
  }, [secondsLeft]);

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
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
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
        setFocusMode(false);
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
  const [showPlaylist, setShowPlaylist] = useState(false);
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

  const selectTrack = (idx) => {
    setMusicIndex(idx);
    audioEngine.startMusic(MUSIC_TRACKS[idx], musicVolume);
    setMusicPlaying(true);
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
    ? 'bg-white/68 border-slate-900/10 text-slate-900 shadow-xl shadow-slate-900/5'
    : 'bg-black/38 border-white/12 text-slate-100 shadow-2xl shadow-black/40';
  const subtleBtn = isLightTheme
    ? 'bg-slate-900/5 border-slate-900/10 hover:bg-slate-900/10 text-slate-800'
    : 'bg-white/8 border-white/12 hover:bg-white/15 text-slate-100';
  const mutedText = isLightTheme ? 'text-slate-600' : 'text-slate-300/75';

  // Formatted values
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const todaySessions = history[getTodayKey()]?.sessions || 0;
  const goalPct = Math.min(100, Math.round((todaySessions / (settings.dailyGoal || 4)) * 100));

  const clockStr = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: settings.clockFormat === '12',
  });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const greeting = getGreeting(now.getHours());
  const track = MUSIC_TRACKS[musicIndex] || MUSIC_TRACKS[0];

  const handleUpdateSettings = (patch) => setSettings((prev) => ({ ...prev, ...patch }));

  return (
    <div
      className={`min-h-screen w-full relative overflow-x-hidden transition-colors duration-500 ${
        isLightTheme ? 'text-slate-900' : 'text-slate-100'
      }`}
    >
      {/* Welcome Loading Animation */}
      <AnimatePresence>
        {booting && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090b10] text-slate-100"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center gap-3"
            >
              <BrandLogo className="w-12 h-12" />
              <span className="text-xl font-semibold tracking-tight">RienvaStudy</span>
              <span className="text-xs text-slate-400">Preparing your calm workspace...</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Animated Background */}
      <BackgroundScene
        sceneId={sceneId}
        isLightTheme={settings.theme === 'light'}
        blurAmount={settings.blurAmount || 0}
        focusMode={focusMode}
        motionMode={motionMode}
      />

      <AnimatePresence mode="wait">
        {showPricing ? (
          <motion.div
            key="pricing-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PricingPage
              currentPlan={currentPlan}
              isLightTheme={isLightTheme}
              onBack={() => setShowPricing(false)}
              onSelectPlan={(plan, billing) => {
                if (plan.id === 'free') {
                  setCurrentPlan('free');
                  setShowPricing(false);
                } else {
                  setCheckoutState({ plan, billing });
                }
              }}
            />
          </motion.div>
        ) : showLanding ? (
          <motion.div
            key="landing-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <LandingPage
              onEnter={() => setShowLanding(false)}
              onOpenPricing={() => setShowPricing(true)}
              isLightTheme={isLightTheme}
            />
          </motion.div>
        ) : focusMode ? (
          /* ════════════════ FOCUS MODE ════════════════ */
          <motion.div
            key="focus-session"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="fixed inset-0 z-30 flex flex-col items-center justify-center px-4"
          >
            <motion.div
              animate={{ scale: 1.12 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center"
            >
              <svg className="w-full h-full -rotate-90 drop-shadow-2xl" viewBox="0 0 300 300">
                <circle
                  cx="150"
                  cy="150"
                  r={radius}
                  fill="rgba(0,0,0,0.2)"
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

            <div
              className={`flex items-center gap-3 mt-14 transition-opacity duration-500 ${
                controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                onClick={handleToggleStart}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-full text-white font-semibold text-sm sm:text-base shadow-xl transition hover:scale-105 cursor-pointer"
                style={{ background: 'var(--accent)', boxShadow: '0 12px 32px -8px var(--accent)' }}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                onClick={handleReset}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-full border backdrop-blur-xl font-medium text-sm sm:text-base transition hover:scale-105 cursor-pointer ${subtleBtn}`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
            <p
              className={`mt-4 text-[11px] opacity-60 transition-opacity duration-500 ${
                controlsVisible ? 'opacity-60' : 'opacity-0'
              }`}
            >
              Press ESC to exit Focus Mode
            </p>
          </motion.div>
        ) : (
          /* ════════════════ NORMAL WORKSPACE ════════════════ */
          <motion.div
            key="normal-workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen flex flex-col"
          >
            {/* Top Bar */}
            <header className="w-full max-w-[1460px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-2 flex items-center justify-between gap-4">
              <button
                onClick={() => setShowLanding(true)}
                className="flex items-center gap-3 min-w-0 text-left hover:opacity-85 transition cursor-pointer"
                title="Back to Welcome Page"
              >
                <BrandLogo className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-semibold tracking-tight leading-none">
                    RienvaStudy
                  </div>
                  <div className={`text-[11px] truncate mt-0.5 ${mutedText}`}>
                    {greeting} · {dateStr}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div
                  className={`hidden sm:flex items-center px-3.5 py-2 rounded-full border backdrop-blur-xl font-mono-clock text-xs sm:text-sm font-medium ${glassCard}`}
                >
                  {clockStr}
                </div>

                {!isPro && (
                  <button
                    onClick={() => setShowPricing(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white shadow-md transition hover:scale-105 cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>Upgrade to Pro</span>
                  </button>
                )}

                <button
                  onClick={() => setAccountOpen(true)}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Account & Billing"
                  aria-label="Account"
                >
                  <User className="w-4 h-4" />
                </button>

                {installPrompt && (
                  <button
                    onClick={async () => {
                      installPrompt.prompt();
                      setInstallPrompt(null);
                    }}
                    className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full border backdrop-blur-xl text-xs font-medium transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                    title="Install RienvaStudy App"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install</span>
                  </button>
                )}

                <button
                  onClick={() => setStudioOpen(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border backdrop-blur-xl text-xs font-medium transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Rienva Studio (Record, Share, Stream & Camera)"
                  aria-label="Rienva Studio"
                >
                  <Video className="w-4 h-4" />
                  <span className="hidden xl:inline">Rienva Studio</span>
                </button>

                <button
                  onClick={() => setMusicSearchOpen((o) => !o)}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Search Music (YouTube API)"
                  aria-label="Search Music"
                >
                  <Search className="w-4 h-4" />
                </button>

                <button
                  onClick={openPiP}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Floating Mini Timer (PiP)"
                  aria-label="Picture-in-Picture Timer"
                >
                  <PictureInPicture2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() =>
                    handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                  }
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Toggle Theme"
                  aria-label="Toggle Theme"
                >
                  {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  onClick={toggleFullscreen}
                  className={`p-2.5 rounded-full border backdrop-blur-xl transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  title="Fullscreen (F)"
                  aria-label="Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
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

            {/* Main 3-Column Section */}
            <main className="flex-1 w-full max-w-[1460px] mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* LEFT SIDE PANEL: Music + Ambient Sounds */}
              <motion.aside
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-3 order-2 lg:order-1 space-y-4"
              >
                {/* Music Player */}
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        <Music className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{track.title}</div>
                        <div className={`text-[11px] truncate ${mutedText}`}>{track.artist}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPlaylist((s) => !s)}
                      className="text-[10px] px-2 py-1 rounded-lg bg-white/8 hover:bg-white/15 transition cursor-pointer shrink-0"
                    >
                      {showPlaylist ? 'Hide' : 'Playlist'}
                    </button>
                  </div>

                  {showPlaylist && (
                    <div className="mb-3 space-y-1 max-h-36 overflow-y-auto pr-1">
                      {MUSIC_TRACKS.map((t, idx) => {
                        const isFav = favMusic.includes(t.id);
                        return (
                          <div key={t.id} className="flex items-center gap-1">
                            <button
                              onClick={() => selectTrack(idx)}
                              className={`flex-1 text-left px-2.5 py-1.5 rounded-lg text-[11px] truncate transition cursor-pointer ${
                                idx === musicIndex
                                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                                  : 'hover:bg-white/10 opacity-80'
                              }`}
                            >
                              {t.title}
                            </button>
                            <button
                              onClick={() => toggleFav(setFavMusic, t.id)}
                              className={`p-1 rounded-lg transition cursor-pointer ${
                                isFav ? 'text-rose-400' : 'opacity-35 hover:opacity-80'
                              }`}
                              aria-label="Favorite track"
                            >
                              <Heart className="w-3 h-3" fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-1 mb-3">
                    <button
                      onClick={() => setMusicShuffle((s) => !s)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        musicShuffle ? 'text-[var(--accent)] bg-[var(--accent-soft)]' : 'opacity-60 hover:opacity-100'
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
                        musicRepeat ? 'text-[var(--accent)] bg-[var(--accent-soft)]' : 'opacity-60 hover:opacity-100'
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

                {/* Ambient Sounds */}
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                      Ambient Sounds
                    </span>
                    <button
                      onClick={() => setSoundFavOnly((f) => !f)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] border transition cursor-pointer ${
                        soundFavOnly
                          ? 'border-rose-400/40 bg-rose-500/20 text-rose-300'
                          : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Heart className="w-2.5 h-2.5" fill={soundFavOnly ? 'currentColor' : 'none'} />
                      <span>Fav</span>
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {AMBIENT_SOUNDS.filter((s) => !soundFavOnly || favSounds.includes(s.id)).map((sound) => {
                      const soundIdx = AMBIENT_SOUNDS.findIndex((x) => x.id === sound.id);
                      const locked = !isPro && soundIdx >= 10;
                      const Icon = SOUND_ICONS[sound.icon] || Radio;
                      const st = ambientState[sound.id] || { active: false, volume: 0.5 };
                      const isFav = favSounds.includes(sound.id);
                      return (
                        <div key={sound.id} className={`flex items-center gap-1.5 ${locked ? 'opacity-65' : ''}`}>
                          <button
                            onClick={() => (locked ? setShowPricing(true) : toggleAmbient(sound.id))}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
                              st.active && !locked ? 'text-white' : subtleBtn
                            }`}
                            style={st.active && !locked ? { background: 'var(--accent)' } : undefined}
                            aria-label={locked ? `Unlock ${sound.name}` : `${st.active ? 'Pause' : 'Play'} ${sound.name}`}
                            title={locked ? 'Upgrade to Pro to unlock' : sound.name}
                          >
                            {locked ? <Lock className="w-3 h-3" /> : <Icon className="w-3.5 h-3.5" />}
                          </button>
                          <span className="text-[11px] font-medium w-22 truncate">{sound.name}</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            disabled={locked}
                            value={st.volume}
                            onChange={(e) => setAmbientVol(sound.id, parseFloat(e.target.value))}
                            className="focus-slider flex-1 disabled:opacity-40"
                            aria-label={`${sound.name} volume`}
                          />
                          <button
                            onClick={() => toggleFav(setFavSounds, sound.id)}
                            className={`p-0.5 transition cursor-pointer shrink-0 ${
                              isFav ? 'text-rose-400' : 'opacity-30 hover:opacity-80'
                            }`}
                            aria-label={`Favorite ${sound.name}`}
                          >
                            <Heart className="w-3 h-3" fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>

              {/* CENTER: Quote + Timer + Goal Progress */}
              <motion.section
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center py-2"
              >
                {/* Daily Motivational Quote */}
                <p className={`font-serif-display italic text-lg sm:text-xl text-center mb-4 max-w-md opacity-90`}>
                  “{quote.text}”
                </p>

                {/* Mode Pills */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-5">
                  {TIMER_MODES.map((m) => {
                    const active = modeId === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleSelectMode(m.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border backdrop-blur-xl transition hover:scale-[1.03] cursor-pointer ${
                          active ? 'text-white border-transparent shadow-lg' : subtleBtn
                        }`}
                        style={active ? { background: 'var(--accent)' } : undefined}
                      >
                        {m.label}
                        <span className="opacity-70 ml-1 text-[10px]">{m.sub}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Timer Input */}
                {modeId === 'custom' && (
                  <div className={`flex items-center gap-2.5 mb-4 px-4 py-1.5 rounded-full border backdrop-blur-xl text-xs ${glassCard}`}>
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
                      className="w-14 px-2 py-0.5 rounded-lg bg-black/20 border border-white/15 text-center font-mono-clock outline-none"
                    />
                  </div>
                )}

                {/* Large Circular Progress Ring */}
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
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
                      {modeId === 'short' ? 'Break' : modeId === 'deep' ? 'Deep Work' : 'Focus'}
                    </span>
                    <div className="font-mono-clock text-6xl sm:text-7xl font-semibold tracking-tight leading-none">
                      {mins}:{secs}
                    </div>
                  </div>
                </div>

                {/* Start / Pause, Reset, Skip */}
                <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
                  <button
                    onClick={handleReset}
                    title="Reset (R)"
                    className={`flex items-center gap-2 px-5 py-3 rounded-full border backdrop-blur-xl text-sm font-medium transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>

                  <button
                    onClick={handleToggleStart}
                    title="Start / Pause (Space)"
                    className="flex items-center gap-2.5 px-9 py-3.5 rounded-full text-white font-semibold text-sm sm:text-base shadow-xl transition hover:scale-105 cursor-pointer"
                    style={{ background: 'var(--accent)', boxShadow: '0 14px 36px -10px var(--accent)' }}
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isRunning ? 'Pause' : 'Start'}</span>
                  </button>

                  <button
                    onClick={handleSkip}
                    title="Skip"
                    className={`flex items-center gap-2 px-5 py-3 rounded-full border backdrop-blur-xl text-sm font-medium transition hover:scale-105 cursor-pointer ${subtleBtn}`}
                  >
                    <span>Skip</span>
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Today's Focus Goal Bar */}
                <div className={`mt-6 w-64 px-4 py-2.5 rounded-2xl border backdrop-blur-xl ${glassCard}`}>
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="opacity-75">Today’s Goal</span>
                    <span className="font-mono-clock font-semibold">
                      {todaySessions} / {settings.dailyGoal || 4} sessions
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${goalPct}%`, background: 'var(--accent)' }}
                    />
                  </div>
                </div>
              </motion.section>

              {/* RIGHT SIDE PANEL: Tabbed Scenes / Tasks / Notes / Stats */}
              <motion.aside
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-3 order-3"
              >
                <div className={`rounded-3xl border backdrop-blur-2xl p-4 ${glassCard}`}>
                  {/* Tab Switcher */}
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-black/20 mb-3.5">
                    {[
                      { id: 'scenes', icon: ImageIcon, label: 'Scenes' },
                      { id: 'tasks', icon: ListChecks, label: 'Tasks' },
                      { id: 'notes', icon: FileText, label: 'Notes' },
                      { id: 'stats', icon: BarChart3, label: 'Stats' },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = rightTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setRightTab(tab.id)}
                          className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-[10px] font-medium transition cursor-pointer ${
                            active ? 'text-white shadow-sm' : 'opacity-60 hover:opacity-100'
                          }`}
                          style={active ? { background: 'var(--accent)' } : undefined}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {rightTab === 'scenes' && (
                    <div className="space-y-2.5">
                      {/* Background Motion Mode */}
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-black/20">
                        {['static', 'animated', 'parallax'].map((m) => {
                          const modeLocked = m !== 'static' && !isPlus;
                          return (
                            <button
                              key={m}
                              onClick={() => (modeLocked ? setShowPricing(true) : setMotionMode(m))}
                              className={`flex-1 py-1 rounded-lg text-[10px] font-medium capitalize inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                                motionMode === m
                                  ? 'bg-white/20 text-white shadow-sm'
                                  : 'opacity-55 hover:opacity-90'
                              }`}
                              title={modeLocked ? 'Upgrade to Focus Plus to unlock' : m}
                            >
                              {modeLocked && <Lock className="w-2.5 h-2.5" />}
                              <span>{m}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Category Filter Pills */}
                      <div className="flex flex-wrap gap-1">
                        {SCENE_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setSceneCategory(cat)}
                            className={`px-2 py-0.5 rounded-full text-[10px] border transition cursor-pointer ${
                              sceneCategory === cat
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-white/10 opacity-65 hover:opacity-100'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Scenes List (48 themes, first 10 free) */}
                      <div className="grid grid-cols-1 gap-1.5 max-h-[19rem] overflow-y-auto pr-1">
                        {SCENES.filter((s) =>
                          sceneCategory === 'All'
                            ? true
                            : sceneCategory === 'Favorites'
                            ? favScenes.includes(s.id)
                            : s.category === sceneCategory
                        ).map((s) => {
                          const sIdx = SCENES.findIndex((x) => x.id === s.id);
                          const locked = !isPro && sIdx >= 10;
                          const active = sceneId === s.id;
                          const isFav = favScenes.includes(s.id);
                          return (
                            <div key={s.id} className="flex items-center gap-1">
                              <button
                                onClick={() => (locked ? setShowPricing(true) : setSceneId(s.id))}
                                className={`flex-1 flex items-center justify-between px-3 py-1.5 rounded-xl border text-left text-xs font-medium transition cursor-pointer min-w-0 ${
                                  active
                                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                    : subtleBtn
                                } ${locked ? 'opacity-65' : ''}`}
                                title={locked ? 'Upgrade to Pro to unlock' : s.name}
                              >
                                <span className="truncate flex items-center gap-1.5">
                                  {locked && <Lock className="w-3 h-3 shrink-0 opacity-80" />}
                                  <span className="truncate">{s.name}</span>
                                </span>
                                <span className="hidden sm:inline text-[9px] opacity-55 ml-2 shrink-0">
                                  {locked ? 'Pro' : s.tag}
                                </span>
                              </button>
                              <button
                                onClick={() => toggleFav(setFavScenes, s.id)}
                                className={`p-1.5 rounded-xl transition cursor-pointer shrink-0 ${
                                  isFav ? 'text-rose-400' : 'opacity-30 hover:opacity-85'
                                }`}
                                aria-label={`Favorite ${s.name}`}
                              >
                                <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                            </div>
                          );
                        })}
                        {sceneCategory === 'Favorites' && favScenes.length === 0 && (
                          <p className="text-[11px] opacity-55 text-center py-6">
                            Tap the heart icon on any theme to save it here.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {rightTab === 'tasks' && (
                    <TodoPanel todos={todos} setTodos={setTodos} isLightTheme={isLightTheme} />
                  )}

                  {rightTab === 'notes' && (
                    <NotesPanel notes={notes} setNotes={setNotes} isLightTheme={isLightTheme} />
                  )}

                  {rightTab === 'stats' && (
                    <div className="relative">
                      <div className={!isPro ? 'blur-[2.5px] pointer-events-none select-none opacity-65' : ''}>
                        <StatsPanel history={history} isLightTheme={isLightTheme} />
                      </div>
                      {!isPro && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-black/20 rounded-2xl">
                          <Lock className="w-6 h-6 mb-2" style={{ color: 'var(--accent)' }} />
                          <p className="text-xs font-semibold mb-1">Advanced Analytics &amp; Heatmap</p>
                          <p className="text-[11px] opacity-75 mb-3">Upgrade to Focus Pro to unlock</p>
                          <button
                            onClick={() => setShowPricing(true)}
                            className="px-4 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg cursor-pointer hover:scale-105 transition"
                            style={{ background: 'var(--accent)' }}
                          >
                            Upgrade to Unlock
                          </button>
                        </div>
                      )}
                    </div>
                  )}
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

      {/* Demo Checkout Modal */}
      <CheckoutModal
        plan={checkoutState?.plan}
        billing={checkoutState?.billing}
        onClose={() => setCheckoutState(null)}
        onComplete={handleCheckoutComplete}
      />

      {/* User Account & Billing Modal */}
      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        currentPlan={currentPlan}
        subStatus={subStatus}
        invoices={invoices}
        onOpenPricing={() => setShowPricing(true)}
        onCancelPlan={() => setSubStatus('cancelled')}
        onRenewPlan={() => setSubStatus('active')}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {/* Admin Panel Modal */}
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        invoices={invoices}
      />

      {/* Persistent Floating Music Search Mini-Player (always mounted so playback never stops) */}
      <FloatingMusicPlayer
        isOpen={musicSearchOpen}
        onClose={() => setMusicSearchOpen(false)}
        onToggleOpen={() => setMusicSearchOpen((o) => !o)}
        focusMode={focusMode}
      />

      {/* Lazy-Loaded Screen Studio (Screen Recording & Live Streaming) */}
      {studioOpen && (
        <Suspense fallback={null}>
          <ScreenStudio
            open={studioOpen}
            onClose={() => setStudioOpen(false)}
            isPro={isPro}
            onOpenPricing={() => {
              setStudioOpen(false);
              setShowPricing(true);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
