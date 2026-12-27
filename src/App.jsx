import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BackgroundScene from './components/BackgroundScene';
import LandingPage from './components/LandingPage';
import FocusWorkspace from './components/FocusWorkspace';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#818cf8',
  alarmSound: 'chime',
  notifications: false,
  autoStartBreak: false,
  autoStartFocus: false,
};

export default function App() {
  const [view, setView] = useState('focus'); // 'landing' | 'focus'
  const [sceneId, setSceneId] = useState(() => localStorage.getItem('ff_scene') || 'cozy-study');
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem('ff_settings');
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem('ff_scene', sceneId);
  }, [sceneId]);

  useEffect(() => {
    localStorage.setItem('ff_settings', JSON.stringify(settings));
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.documentElement.style.setProperty('--accent-soft', `${settings.accent}28`);
  }, [settings]);

  const isLightTheme = settings.theme === 'light' || sceneId === 'minimal-white';

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className={isLightTheme ? 'text-slate-900 min-h-screen' : 'text-slate-100 min-h-screen'}>
      <BackgroundScene sceneId={sceneId} isLightTheme={settings.theme === 'light'} />

      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <LandingPage onStart={() => setView('focus')} isLightTheme={isLightTheme} />
          </motion.div>
        ) : (
          <motion.div
            key="focus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <FocusWorkspace
              onBackHome={() => setView('landing')}
              sceneId={sceneId}
              onSelectScene={setSceneId}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
