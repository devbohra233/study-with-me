import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sun, Moon, Bell, Volume2, Type, Clock, Target, Sparkles } from 'lucide-react';
import { ACCENT_COLORS, ALARM_SOUNDS, FONT_OPTIONS, SCENES } from '../data/constants';
import { audioEngine } from '../utils/audioEngine';
import { requestNativeNotificationPermission } from '../utils/nativeBridge';

export default function SettingsModal({ open, onClose, settings, onUpdateSettings, sceneId, onSelectScene }) {
  const isLight = settings.theme === 'light';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border p-6 shadow-2xl ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-[#11141d] border-white/10 text-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Workspace Settings</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
                aria-label="Close settings"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {/* Theme */}
              <div className="flex items-center justify-between">
                <span>Appearance</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      !isLight ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-slate-200'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" /> Dark
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ theme: 'light' })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      isLight ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" /> Light
                  </button>
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <div className="mb-2">Accent Color</div>
                <div className="flex items-center gap-2.5">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onUpdateSettings({ accent: c.hex })}
                      title={c.name}
                      className={`w-7 h-7 rounded-full transition transform cursor-pointer ${
                        settings.accent === c.hex ? 'scale-125 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Font Selection */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Type className="w-4 h-4 opacity-70" /> Font
                </span>
                <select
                  value={settings.fontId || 'jakarta'}
                  onChange={(e) => onUpdateSettings({ fontId: e.target.value })}
                  className={`px-3 py-1.5 rounded-xl border text-xs outline-none cursor-pointer ${
                    isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/15'
                  }`}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id} className="text-slate-900">
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clock Format */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 opacity-70" /> Clock Format
                </span>
                <div className="flex items-center gap-1.5">
                  {['12', '24'].map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => onUpdateSettings({ clockFormat: fmt })}
                      className={`px-3 py-1 rounded-xl border text-xs font-medium cursor-pointer ${
                        (settings.clockFormat || '24') === fmt
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : isLight
                          ? 'border-slate-200'
                          : 'border-white/10'
                      }`}
                    >
                      {fmt}h
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Scene */}
              <div className="flex items-center justify-between">
                <span>Background</span>
                <select
                  value={sceneId}
                  onChange={(e) => onSelectScene(e.target.value)}
                  className={`px-3 py-1.5 rounded-xl border text-xs outline-none cursor-pointer max-w-[180px] ${
                    isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/15'
                  }`}
                >
                  {SCENES.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Background Blur */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 opacity-70" /> Background Blur
                  </span>
                  <span className="text-xs opacity-70 font-mono">{settings.blurAmount || 0}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="16"
                  step="1"
                  value={settings.blurAmount || 0}
                  onChange={(e) => onUpdateSettings({ blurAmount: Number(e.target.value) })}
                  className="focus-slider w-full"
                />
              </div>

              {/* Daily Focus Goal */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Target className="w-4 h-4 opacity-70" /> Daily Goal (sessions)
                </span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.dailyGoal || 4}
                  onChange={(e) =>
                    onUpdateSettings({ dailyGoal: Math.max(1, Math.min(20, Number(e.target.value) || 4)) })
                  }
                  className={`w-16 px-2.5 py-1 rounded-xl border text-xs text-center font-mono outline-none ${
                    isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/15'
                  }`}
                />
              </div>

              {/* Alarm Sound */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 opacity-70" /> Timer Sound
                </span>
                <select
                  value={settings.alarmSound}
                  onChange={(e) => {
                    onUpdateSettings({ alarmSound: e.target.value });
                    audioEngine.playAlarm(e.target.value);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs outline-none cursor-pointer ${
                    isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/15'
                  }`}
                >
                  {ALARM_SOUNDS.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notifications */}
              <label className="flex items-center justify-between cursor-pointer pt-1">
                <span className="flex items-center gap-2">
                  <Bell className="w-4 h-4 opacity-70" /> Browser Notifications
                </span>
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    if (checked) {
                      requestNativeNotificationPermission();
                    }
                    onUpdateSettings({ notifications: checked });
                  }}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span>Auto Break</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreak}
                  onChange={(e) => onUpdateSettings({ autoStartBreak: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span>Auto Next Session</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartFocus}
                  onChange={(e) => onUpdateSettings({ autoStartFocus: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
