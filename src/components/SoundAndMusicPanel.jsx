import React from 'react';
import {
  CloudRain,
  CloudLightning,
  Flame,
  Waves,
  Bird,
  Coffee,
  Wind,
  Radio,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  Music,
} from 'lucide-react';
import { AMBIENT_SOUNDS, MUSIC_TRACKS } from '../data/constants';

const ICON_MAP = {
  CloudRain,
  CloudLightning,
  Flame,
  Waves,
  Bird,
  Coffee,
  Wind,
  Radio,
};

export default function SoundAndMusicPanel({
  ambientState,
  onToggleAmbient,
  onAmbientVolume,
  musicPlaying,
  musicTrackIndex,
  musicVolume,
  musicShuffle,
  musicRepeat,
  onToggleMusic,
  onNextTrack,
  onPrevTrack,
  onToggleShuffle,
  onToggleRepeat,
  onMusicVolume,
  isLightTheme,
}) {
  const track = MUSIC_TRACKS[musicTrackIndex] || MUSIC_TRACKS[0];
  const surface = isLightTheme
    ? 'bg-white/75 border-slate-200/80 text-slate-900 shadow-lg shadow-slate-900/5'
    : 'bg-white/[0.05] border-white/10 text-slate-100 shadow-xl shadow-black/30';
  const muted = isLightTheme ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className="space-y-5">
      {/* Instrumental Music Player */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-5 ${surface}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Music className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight">{track.title}</div>
              <div className={`text-xs ${muted}`}>{track.artist}</div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToggleShuffle}
              aria-label="Shuffle"
              title="Shuffle"
              className={`p-2 rounded-xl transition cursor-pointer ${
                musicShuffle ? 'text-[var(--accent)] bg-[var(--accent-soft)]' : 'hover:bg-white/10 opacity-70'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onPrevTrack}
              aria-label="Previous track"
              className="p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Pause music' : 'Play music'}
              className="p-2.5 rounded-xl text-white transition cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={onNextTrack}
              aria-label="Next track"
              className="p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleRepeat}
              aria-label="Repeat"
              title="Repeat"
              className={`p-2 rounded-xl transition cursor-pointer ${
                musicRepeat ? 'text-[var(--accent)] bg-[var(--accent-soft)]' : 'hover:bg-white/10 opacity-70'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Volume2 className={`w-4 h-4 shrink-0 ${muted}`} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={musicVolume}
            onChange={(e) => onMusicVolume(parseFloat(e.target.value))}
            className="focus-slider w-full"
            aria-label="Music volume"
          />
        </div>
      </div>

      {/* Ambient Soundscapes */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-5 ${surface}`}>
        <h3 className="text-sm font-semibold mb-3.5">Ambient Soundscapes</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {AMBIENT_SOUNDS.map((sound) => {
            const Icon = ICON_MAP[sound.icon] || Radio;
            const state = ambientState[sound.id] || { active: false, volume: 0.5 };
            return (
              <div
                key={sound.id}
                className={`p-3 rounded-2xl border transition ${
                  state.active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : isLightTheme
                    ? 'border-slate-200/80 bg-slate-100/60'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Icon className="w-4 h-4" style={state.active ? { color: 'var(--accent)' } : undefined} />
                    <span>{sound.name}</span>
                  </div>
                  <button
                    onClick={() => onToggleAmbient(sound.id)}
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      state.active ? 'text-white' : 'bg-white/10 hover:bg-white/15'
                    }`}
                    style={state.active ? { background: 'var(--accent)' } : undefined}
                    aria-label={`${state.active ? 'Pause' : 'Play'} ${sound.name}`}
                  >
                    {state.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={state.volume}
                  onChange={(e) => onAmbientVolume(sound.id, parseFloat(e.target.value))}
                  className="focus-slider w-full"
                  aria-label={`${sound.name} volume`}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
