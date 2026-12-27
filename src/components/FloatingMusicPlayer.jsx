import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Heart,
  ListMusic,
  History,
  X,
  ChevronUp,
  ChevronDown,
  Plus,
  Music2,
} from 'lucide-react';
import { YT_CURATED_CATALOG, extractYouTubeId, formatIsoDuration } from '../data/youtubeCatalog';
import { MUSIC_TRACKS } from '../data/constants';
import { audioEngine } from '../utils/audioEngine';

let ytApiPromise = null;
function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function FloatingMusicPlayer({ isOpen, onClose, onToggleOpen, focusMode }) {
  const [tab, setTab] = useState('search'); // 'search' | 'queue' | 'recent' | 'favorites' | 'library'
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(YT_CURATED_CATALOG);
  const [searching, setSearching] = useState(false);
  const [searchNote, setSearchNote] = useState('');

  const [queue, setQueue] = useState(() => loadLS('ff_yt_queue', [YT_CURATED_CATALOG[0]]));
  const [currentTrack, setCurrentTrack] = useState(() => loadLS('ff_yt_current', null));
  const [recent, setRecent] = useState(() => loadLS('ff_yt_recent', []));
  const [favorites, setFavorites] = useState(() => loadLS('ff_yt_favs', []));
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => loadLS('ff_yt_vol', 60));
  const [showVideo, setShowVideo] = useState(false);

  const playerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => localStorage.setItem('ff_yt_queue', JSON.stringify(queue)), [queue]);
  useEffect(() => localStorage.setItem('ff_yt_recent', JSON.stringify(recent)), [recent]);
  useEffect(() => localStorage.setItem('ff_yt_favs', JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem('ff_yt_vol', JSON.stringify(volume)), [volume]);
  useEffect(() => {
    if (currentTrack) localStorage.setItem('ff_yt_current', JSON.stringify(currentTrack));
  }, [currentTrack]);

  // Initialize official YouTube IFrame Player API when a YouTube track is selected
  useEffect(() => {
    if (!currentTrack || currentTrack.source !== 'youtube') return;
    let active = true;
    loadYouTubeAPI().then((YT) => {
      if (!active || !containerRef.current) return;
      if (playerRef.current) {
        try {
          playerRef.current.loadVideoById(currentTrack.id);
          playerRef.current.setVolume(volume);
          playerRef.current.playVideo();
          return;
        } catch {}
      }
      playerRef.current = new YT.Player(containerRef.current, {
        height: '160',
        width: '100%',
        videoId: currentTrack.id,
        playerVars: {
          autoplay: 1,
          controls: 1,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(volume);
            e.target.playVideo();
            setIsPlaying(true);
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) setIsPlaying(true);
            else if (e.data === YT.PlayerState.PAUSED) setIsPlaying(false);
            else if (e.data === YT.PlayerState.ENDED) handleNext();
          },
        },
      });
    });
    return () => {
      active = false;
    };
  }, [currentTrack?.id, currentTrack?.source]);

  // Sync volume
  useEffect(() => {
    if (currentTrack?.source === 'youtube' && playerRef.current?.setVolume) {
      try {
        playerRef.current.setVolume(volume);
      } catch {}
    } else if (currentTrack?.source === 'builtin') {
      audioEngine.setMusicVolume(volume / 100);
    }
  }, [volume, currentTrack?.source]);

  const playTrack = (track) => {
    if (track.source === 'builtin') {
      try {
        playerRef.current?.pauseVideo?.();
      } catch {}
      const found = MUSIC_TRACKS.find((t) => t.id === track.id) || MUSIC_TRACKS[0];
      audioEngine.startMusic(found, volume / 100);
      setCurrentTrack(track);
      setIsPlaying(true);
    } else {
      audioEngine.stopMusic();
      setCurrentTrack(track);
      setIsPlaying(true);
    }

    setRecent((prev) => [track, ...prev.filter((x) => x.id !== track.id)].slice(0, 15));
    setQueue((prev) => (prev.some((x) => x.id === track.id) ? prev : [...prev, track]));
  };

  const togglePlay = () => {
    if (!currentTrack) {
      playTrack(YT_CURATED_CATALOG[0]);
      return;
    }
    if (currentTrack.source === 'builtin') {
      if (isPlaying) {
        audioEngine.stopMusic();
        setIsPlaying(false);
      } else {
        const found = MUSIC_TRACKS.find((t) => t.id === currentTrack.id) || MUSIC_TRACKS[0];
        audioEngine.startMusic(found, volume / 100);
        setIsPlaying(true);
      }
      return;
    }
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo?.();
        setIsPlaying(false);
      } else {
        playerRef.current.playVideo?.();
        setIsPlaying(true);
      }
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const next = queue[(idx + 1) % queue.length];
    if (next) playTrack(next);
  };

  const handlePrev = () => {
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) playTrack(prev);
  };

  const toggleFav = (track) => {
    setFavorites((prev) =>
      prev.some((x) => x.id === track.id)
        ? prev.filter((x) => x.id !== track.id)
        : [track, ...prev]
    );
  };

  const addToQueue = (track) => {
    setQueue((prev) => (prev.some((x) => x.id === track.id) ? prev : [...prev, track]));
  };

  // Search handler (official YouTube Data API v3 if key configured, else curated + direct URL/ID)
  const handleSearch = async (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      setResults(YT_CURATED_CATALOG);
      setSearchNote('');
      return;
    }

    // Check if user pasted a direct YouTube link or 11-char ID
    const ytId = extractYouTubeId(q);
    if (ytId) {
      const directTrack = {
        id: ytId,
        source: 'youtube',
        title: `YouTube Track (${ytId})`,
        artist: 'Official YouTube Embed',
        duration: '—',
        cover: `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
      };
      setResults([directTrack, ...YT_CURATED_CATALOG]);
      playTrack(directTrack);
      setSearchNote('Playing via official YouTube IFrame Player API.');
      return;
    }

    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (apiKey) {
      setSearching(true);
      setSearchNote('');
      try {
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=10&q=${encodeURIComponent(
            q
          )}&key=${apiKey}`
        );
        const data = await res.json();
        const items = data.items || [];
        const ids = items.map((it) => it.id.videoId).filter(Boolean).join(',');
        let durations = {};
        if (ids) {
          const vRes = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${apiKey}`
          );
          const vData = await vRes.json();
          (vData.items || []).forEach((v) => {
            durations[v.id] = formatIsoDuration(v.contentDetails?.duration);
          });
        }
        setResults(
          items.map((it) => ({
            id: it.id.videoId,
            source: 'youtube',
            title: it.snippet.title,
            artist: it.snippet.channelTitle,
            duration: durations[it.id.videoId] || '—',
            cover: it.snippet.thumbnails?.medium?.url || it.snippet.thumbnails?.default?.url,
          }))
        );
      } catch {
        setSearchNote('Could not reach YouTube API. Showing curated study tracks.');
        setResults(
          YT_CURATED_CATALOG.filter(
            (t) =>
              t.title.toLowerCase().includes(q.toLowerCase()) ||
              t.artist.toLowerCase().includes(q.toLowerCase())
          )
        );
      } finally {
        setSearching(false);
      }
    } else {
      const filtered = YT_CURATED_CATALOG.filter(
        (t) =>
          t.title.toLowerCase().includes(q.toLowerCase()) ||
          t.artist.toLowerCase().includes(q.toLowerCase()) ||
          (t.category || '').toLowerCase().includes(q.toLowerCase())
      );
      setResults(filtered);
      setSearchNote(
        filtered.length === 0
          ? 'No curated match. Paste a YouTube URL/ID or add VITE_YOUTUBE_API_KEY for live YouTube search.'
          : 'Tip: Paste any YouTube URL/ID to play it directly via the official embed.'
      );
    }
  };

  const builtinTracks = MUSIC_TRACKS.map((t) => ({
    id: t.id,
    source: 'builtin',
    title: t.title,
    artist: 'FocusFlow Built-in (Copyright-Free)',
    duration: '∞ Loop',
    cover: null,
  }));

  const renderList = (items) => (
    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
      {items.length === 0 && (
        <p className="text-[11px] text-slate-400 text-center py-5">Nothing here yet.</p>
      )}
      {items.map((t) => {
        const isCurrent = currentTrack?.id === t.id;
        const isFav = favorites.some((x) => x.id === t.id);
        return (
          <div
            key={`${t.source}-${t.id}`}
            className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs transition ${
              isCurrent
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
            }`}
          >
            {t.cover ? (
              <img
                src={t.cover}
                alt={t.title}
                className="w-11 h-8 rounded-lg object-cover shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-11 h-8 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
                <Music2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
            )}

            <button
              onClick={() => playTrack(t)}
              className="flex-1 min-w-0 text-left cursor-pointer"
            >
              <div className="font-medium truncate text-[11px]">{t.title}</div>
              <div className="text-[10px] text-slate-400 truncate">
                {t.artist} · {t.duration}
              </div>
            </button>

            <button
              onClick={() => addToQueue(t)}
              className="p-1 rounded-lg opacity-50 hover:opacity-100 cursor-pointer"
              title="Add to queue"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => toggleFav(t)}
              className={`p-1 rounded-lg cursor-pointer ${
                isFav ? 'text-rose-400' : 'opacity-40 hover:opacity-90'
              }`}
              title="Favorite"
            >
              <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Hidden/Visible official YouTube IFrame container — stays mounted so music never stops */}
      <div
        className={`fixed bottom-20 left-5 z-40 w-72 rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl transition-all ${
          showVideo && currentTrack?.source === 'youtube' && !focusMode
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none w-0 h-0 border-0'
        }`}
      >
        <div ref={containerRef} />
      </div>

      {/* Expandable Music Search Drawer */}
      <AnimatePresence>
        {isOpen && !focusMode && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-20 left-4 sm:left-6 z-40 w-[calc(100vw-2rem)] sm:w-[23rem] rounded-3xl border border-white/15 bg-[#0f121a]/95 backdrop-blur-2xl text-slate-100 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Search className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>Music Search (YouTube API)</span>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                aria-label="Close music search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="flex gap-1.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search song, artist, or paste YouTube URL..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-black/35 border border-white/15 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                {searching ? '...' : 'Go'}
              </button>
            </form>

            {searchNote && <p className="text-[10px] text-slate-400">{searchNote}</p>}

            {/* Tabs */}
            <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-black/30 text-[10px]">
              {[
                { id: 'search', label: 'Results', icon: Search },
                { id: 'library', label: 'Free', icon: Music2 },
                { id: 'queue', label: 'Queue', icon: ListMusic },
                { id: 'recent', label: 'Recent', icon: History },
                { id: 'favorites', label: 'Favs', icon: Heart },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`py-1 rounded-lg font-medium transition cursor-pointer ${
                    tab === item.id ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'search' && renderList(results)}
            {tab === 'library' && renderList(builtinTracks)}
            {tab === 'queue' && renderList(queue)}
            {tab === 'recent' && renderList(recent)}
            {tab === 'favorites' && renderList(favorites)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Floating Mini-Player (hidden visually in Focus Mode, audio keeps playing!) */}
      {!focusMode && (
        <div className="fixed bottom-4 left-4 sm:left-6 z-30 flex items-center gap-2 px-3 py-2 rounded-full border border-white/15 bg-black/55 backdrop-blur-2xl text-white shadow-2xl max-w-[calc(100vw-2rem)]">
          <button
            onClick={handlePrev}
            className="p-1 hover:text-white/70 transition cursor-pointer"
            aria-label="Previous"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-full text-white transition hover:scale-105 cursor-pointer"
            style={{ background: 'var(--accent)' }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleNext}
            className="p-1 hover:text-white/70 transition cursor-pointer"
            aria-label="Next"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleOpen}
            className="text-left min-w-0 max-w-[130px] sm:max-w-[160px] px-1 cursor-pointer"
          >
            <div className="text-[11px] font-medium truncate">
              {currentTrack ? currentTrack.title : 'Search Music'}
            </div>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 pl-1">
            <Volume2 className="w-3.5 h-3.5 opacity-70" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="focus-slider w-14"
              aria-label="Mini player volume"
            />
          </div>

          {currentTrack?.source === 'youtube' && (
            <button
              onClick={() => setShowVideo((v) => !v)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              title="Toggle YouTube video"
            >
              {showVideo ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      )}
    </>
  );
}
