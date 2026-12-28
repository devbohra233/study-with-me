import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  Shuffle,
  Heart,
  ListMusic,
  History,
  X,
  ChevronUp,
  ChevronDown,
  Plus,
  Music2,
  Eye,
  Calendar,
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

function formatViews(count) {
  const n = Number(count);
  if (!n || Number.isNaN(n)) return '—';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B views`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K views`;
  return `${n} views`;
}

function formatPubDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
}

const SEARCH_TYPES = [
  { id: 'song', label: 'Songs' },
  { id: 'artist', label: 'Artists' },
  { id: 'playlist', label: 'Playlists' },
  { id: 'album', label: 'Albums' },
];

export default function FloatingMusicPlayer({ isOpen, onClose, onToggleOpen, focusMode }) {
  const [tab, setTab] = useState('search'); // 'search' | 'library' | 'queue' | 'recent' | 'favorites'
  const [searchType, setSearchType] = useState('song');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(YT_CURATED_CATALOG);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Persisted state in Local Storage
  const [searchHistory, setSearchHistory] = useState(() => loadLS('ff_yt_search_history', []));
  const [queue, setQueue] = useState(() => loadLS('ff_yt_queue', []));
  const [currentTrack, setCurrentTrack] = useState(() => loadLS('ff_yt_current', null));
  const [recent, setRecent] = useState(() => loadLS('ff_yt_recent', []));
  const [favSongs, setFavSongs] = useState(() => loadLS('ff_yt_fav_songs', []));
  const [favArtists, setFavArtists] = useState(() => loadLS('ff_yt_fav_artists', []));
  const [favPlaylists, setFavPlaylists] = useState(() => loadLS('ff_yt_fav_playlists', []));

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => loadLS('ff_yt_vol', 60));
  const [repeat, setRepeat] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);

  const playerRef = useRef(null);
  const containerRef = useRef(null);
  const handleNextRef = useRef(() => {});

  useEffect(() => localStorage.setItem('ff_yt_search_history', JSON.stringify(searchHistory)), [searchHistory]);
  useEffect(() => localStorage.setItem('ff_yt_queue', JSON.stringify(queue)), [queue]);
  useEffect(() => localStorage.setItem('ff_yt_recent', JSON.stringify(recent)), [recent]);
  useEffect(() => localStorage.setItem('ff_yt_fav_songs', JSON.stringify(favSongs)), [favSongs]);
  useEffect(() => localStorage.setItem('ff_yt_fav_artists', JSON.stringify(favArtists)), [favArtists]);
  useEffect(() => localStorage.setItem('ff_yt_fav_playlists', JSON.stringify(favPlaylists)), [favPlaylists]);
  useEffect(() => localStorage.setItem('ff_yt_vol', JSON.stringify(volume)), [volume]);
  useEffect(() => {
    if (currentTrack) localStorage.setItem('ff_yt_current', JSON.stringify(currentTrack));
  }, [currentTrack]);

  const playTrack = useCallback(
    (track) => {
      if (track.itemType === 'artist') {
        // Save/search artist's songs instead of embedding a channel directly
        setQuery(track.title);
        setSearchType('song');
        return;
      }

      setHasPlayedOnce(true);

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

      setRecent((prev) => [track, ...prev.filter((x) => x.id !== track.id)].slice(0, 20));
      setQueue((prev) => (prev.some((x) => x.id === track.id) ? prev : [...prev, track]));
    },
    [volume]
  );

  const handleNext = useCallback(() => {
    if (queue.length === 0) return;
    if (repeat && currentTrack) {
      if (currentTrack.source === 'youtube' && playerRef.current?.seekTo) {
        playerRef.current.seekTo(0);
        playerRef.current.playVideo?.();
      }
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const nextIdx = shuffle
      ? Math.floor(Math.random() * queue.length)
      : (idx + 1) % queue.length;
    const next = queue[nextIdx];
    if (next) playTrack(next);
  }, [queue, repeat, shuffle, currentTrack, playTrack]);

  useEffect(() => {
    handleNextRef.current = handleNext;
  }, [handleNext]);

  // Lazy load official YouTube IFrame Player API only AFTER first YouTube play
  useEffect(() => {
    if (!hasPlayedOnce || !currentTrack || currentTrack.source !== 'youtube') return;
    let active = true;
    loadYouTubeAPI().then((YT) => {
      if (!active || !containerRef.current) return;
      const isPlaylist = currentTrack.itemType === 'playlist';

      if (playerRef.current) {
        try {
          if (isPlaylist) {
            playerRef.current.loadPlaylist({ list: currentTrack.id, listType: 'playlist' });
          } else {
            playerRef.current.loadVideoById(currentTrack.id);
          }
          playerRef.current.setVolume(volume);
          playerRef.current.playVideo();
          return;
        } catch {}
      }

      playerRef.current = new YT.Player(containerRef.current, {
        height: '165',
        width: '100%',
        videoId: isPlaylist ? undefined : currentTrack.id,
        playerVars: {
          autoplay: 1,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          ...(isPlaylist ? { listType: 'playlist', list: currentTrack.id } : {}),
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
            else if (e.data === YT.PlayerState.ENDED) handleNextRef.current();
          },
        },
      });
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPlayedOnce, currentTrack?.id, currentTrack?.source, currentTrack?.itemType]);

  // Volume sync
  useEffect(() => {
    if (currentTrack?.source === 'youtube' && playerRef.current?.setVolume) {
      try {
        playerRef.current.setVolume(volume);
      } catch {}
    } else if (currentTrack?.source === 'builtin') {
      audioEngine.setMusicVolume(volume / 100);
    }
  }, [volume, currentTrack?.source]);

  const togglePlay = () => {
    if (!currentTrack) {
      playTrack(YT_CURATED_CATALOG[0]);
      return;
    }
    setHasPlayedOnce(true);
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

  const handleStop = () => {
    audioEngine.stopMusic();
    try {
      playerRef.current?.stopVideo?.();
    } catch {}
    setIsPlaying(false);
  };

  const handlePrev = () => {
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) playTrack(prev);
  };

  const toggleFavItem = (item) => {
    if (item.itemType === 'artist') {
      setFavArtists((prev) =>
        prev.some((x) => x.id === item.id) ? prev.filter((x) => x.id !== item.id) : [item, ...prev]
      );
    } else if (item.itemType === 'playlist') {
      setFavPlaylists((prev) =>
        prev.some((x) => x.id === item.id) ? prev.filter((x) => x.id !== item.id) : [item, ...prev]
      );
    } else {
      setFavSongs((prev) =>
        prev.some((x) => x.id === item.id) ? prev.filter((x) => x.id !== item.id) : [item, ...prev]
      );
    }
  };

  const isItemFav = (item) => {
    if (item.itemType === 'artist') return favArtists.some((x) => x.id === item.id);
    if (item.itemType === 'playlist') return favPlaylists.some((x) => x.id === item.id);
    return favSongs.some((x) => x.id === item.id);
  };

  // Official YouTube Data API v3 Search
  const runSearch = async (rawQuery, typeOverride = searchType) => {
    const q = (rawQuery || '').trim();
    if (!q) {
      setResults(YT_CURATED_CATALOG);
      setSearchError('');
      return;
    }

    // Direct YouTube URL/ID support
    const directId = extractYouTubeId(q);
    if (directId) {
      const item = {
        id: directId,
        source: 'youtube',
        itemType: 'song',
        title: `YouTube Track (${directId})`,
        artist: 'Official YouTube Embed',
        channel: 'YouTube',
        duration: '—',
        views: null,
        publishedAt: null,
        cover: `https://i.ytimg.com/vi/${directId}/mqdefault.jpg`,
      };
      setResults([item, ...YT_CURATED_CATALOG]);
      playTrack(item);
      setSearchError('');
      return;
    }

    // Read API key strictly from Vite environment variable
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) {
      setSearchError('Please configure your YouTube API Key.');
      return;
    }

    setSearching(true);
    setSearchError('');
    setSearchHistory((prev) => [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 10));

    try {
      const ytType = typeOverride === 'artist' ? 'channel' : typeOverride === 'playlist' ? 'playlist' : 'video';
      const searchQuery = typeOverride === 'album' ? `${q} full album` : q;
      const embedParam = ytType === 'video' ? '&videoEmbeddable=true' : '';

      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=${ytType}${embedParam}&maxResults=12&q=${encodeURIComponent(
          searchQuery
        )}&key=${encodeURIComponent(apiKey)}`
      );
      const data = await res.json();

      if (!res.ok) {
        const reason = data?.error?.errors?.[0]?.reason || '';
        if (res.status === 403 && reason.toLowerCase().includes('quota')) {
          setSearchError('Daily YouTube API limit reached. Please try again tomorrow.');
        } else {
          setSearchError(data?.error?.message || 'Unable to search YouTube right now.');
        }
        return;
      }

      const items = data.items || [];
      let detailsMap = {};

      if (ytType === 'video' && items.length > 0) {
        const ids = items.map((it) => it.id?.videoId).filter(Boolean).join(',');
        if (ids) {
          const vRes = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics&id=${ids}&key=${encodeURIComponent(
              apiKey
            )}`
          );
          const vData = await vRes.json();
          (vData.items || []).forEach((v) => {
            detailsMap[v.id] = {
              duration: formatIsoDuration(v.contentDetails?.duration),
              views: v.statistics?.viewCount || null,
            };
          });
        }
      }

      const mapped = items
        .map((it) => {
          const id = it.id?.videoId || it.id?.playlistId || it.id?.channelId;
          if (!id) return null;
          const details = detailsMap[id] || {};
          return {
            id,
            source: 'youtube',
            itemType: typeOverride === 'artist' ? 'artist' : typeOverride === 'playlist' ? 'playlist' : 'song',
            title: it.snippet.title,
            artist: it.snippet.channelTitle,
            channel: it.snippet.channelTitle,
            duration: typeOverride === 'playlist' ? 'Playlist' : typeOverride === 'artist' ? 'Artist' : details.duration || '—',
            views: details.views || null,
            publishedAt: it.snippet.publishedAt || null,
            cover: it.snippet.thumbnails?.medium?.url || it.snippet.thumbnails?.default?.url,
          };
        })
        .filter(Boolean);

      setResults(mapped);
    } catch {
      setSearchError('Network error while contacting YouTube API.');
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runSearch(query, searchType);
  };

  const builtinTracks = MUSIC_TRACKS.map((t) => ({
    id: t.id,
    source: 'builtin',
    itemType: 'song',
    title: t.title,
    artist: 'RienvaStudy Ensemble',
    channel: 'Copyright-Free Library',
    duration: '∞ Loop',
    views: null,
    publishedAt: null,
    cover: null,
  }));

  const renderList = (items) => (
    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
      {items.length === 0 && (
        <p className="text-[11px] text-slate-400 text-center py-5">Nothing here yet.</p>
      )}
      {items.map((t) => {
        const isCurrent = currentTrack?.id === t.id;
        const fav = isItemFav(t);
        return (
          <div
            key={`${t.source}-${t.itemType || 'song'}-${t.id}`}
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
                className="w-12 h-9 rounded-lg object-cover shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-12 h-9 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
                <Music2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
            )}

            <button
              onClick={() => playTrack(t)}
              className="flex-1 min-w-0 text-left cursor-pointer"
            >
              <div className="font-medium truncate text-[11px]">{t.title}</div>
              <div className="text-[10px] text-slate-400 truncate">
                {t.channel || t.artist} · {t.duration}
              </div>
              {(t.views || t.publishedAt) && (
                <div className="flex items-center gap-2 text-[9px] text-slate-500 mt-0.5">
                  {t.views && (
                    <span className="inline-flex items-center gap-0.5">
                      <Eye className="w-2.5 h-2.5" /> {formatViews(t.views)}
                    </span>
                  )}
                  {t.publishedAt && (
                    <span className="inline-flex items-center gap-0.5">
                      <Calendar className="w-2.5 h-2.5" /> {formatPubDate(t.publishedAt)}
                    </span>
                  )}
                </div>
              )}
            </button>

            {t.itemType !== 'artist' && (
              <button
                onClick={() =>
                  setQueue((prev) => (prev.some((x) => x.id === t.id) ? prev : [...prev, t]))
                }
                className="p-1 rounded-lg opacity-50 hover:opacity-100 cursor-pointer shrink-0"
                title="Add to queue"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => toggleFavItem(t)}
              className={`p-1 rounded-lg cursor-pointer shrink-0 ${
                fav ? 'text-rose-400' : 'opacity-40 hover:opacity-90'
              }`}
              title="Favorite"
            >
              <Heart className="w-3.5 h-3.5" fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Persistent Official YouTube IFrame container */}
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
            className="fixed bottom-20 left-4 sm:left-6 z-40 w-[calc(100vw-2rem)] sm:w-[25rem] rounded-3xl border border-white/15 bg-[#0f121a]/95 backdrop-blur-2xl text-slate-100 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Search className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>YouTube Music Search</span>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                aria-label="Close music search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex gap-1.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search songs, artists, playlists, albums..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-black/35 border border-white/15 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                {searching ? '...' : 'Search'}
              </button>
            </form>

            {/* Search Type Filters */}
            <div className="flex items-center gap-1">
              {SEARCH_TYPES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSearchType(st.id);
                    if (query.trim()) runSearch(query, st.id);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-medium border transition cursor-pointer ${
                    searchType === st.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-white/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Search History Chips */}
            {tab === 'search' && searchHistory.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {searchHistory.slice(0, 5).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      setQuery(h);
                      runSearch(h, searchType);
                    }}
                    className="px-2 py-0.5 rounded-full bg-white/5 hover:bg-white/10 text-[9px] text-slate-300 cursor-pointer"
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}

            {searchError && (
              <div className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-[11px] text-amber-200">
                {searchError}
              </div>
            )}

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
            {tab === 'favorites' &&
              renderList([...favSongs, ...favPlaylists, ...favArtists])}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Floating Mini-Player */}
      {!focusMode && (
        <div className="fixed bottom-4 left-4 sm:left-6 z-30 flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-full border border-white/15 bg-black/60 backdrop-blur-2xl text-white shadow-2xl max-w-[calc(100vw-2rem)]">
          <button
            onClick={() => setShuffle((s) => !s)}
            className={`hidden sm:block p-1 transition cursor-pointer ${
              shuffle ? 'text-[var(--accent)]' : 'opacity-50 hover:opacity-100'
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
          <button onClick={handlePrev} className="p-1 hover:text-white/70 cursor-pointer" title="Previous">
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-full text-white transition hover:scale-105 cursor-pointer"
            style={{ background: 'var(--accent)' }}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button onClick={handleStop} className="p-1 opacity-70 hover:opacity-100 cursor-pointer" title="Stop">
            <Square className="w-3 h-3" />
          </button>
          <button onClick={handleNext} className="p-1 hover:text-white/70 cursor-pointer" title="Next">
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setRepeat((r) => !r)}
            className={`hidden sm:block p-1 transition cursor-pointer ${
              repeat ? 'text-[var(--accent)]' : 'opacity-50 hover:opacity-100'
            }`}
            title="Repeat"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleOpen}
            className="text-left min-w-0 max-w-[110px] sm:max-w-[150px] px-1 cursor-pointer"
          >
            <div className="text-[11px] font-medium truncate">
              {currentTrack ? currentTrack.title : 'Search Music'}
            </div>
          </button>

          {currentTrack && (
            <button
              onClick={() => toggleFavItem(currentTrack)}
              className={`p-1 cursor-pointer ${
                isItemFav(currentTrack) ? 'text-rose-400' : 'opacity-45 hover:opacity-100'
              }`}
              title="Favorite current song"
            >
              <Heart className="w-3.5 h-3.5" fill={isItemFav(currentTrack) ? 'currentColor' : 'none'} />
            </button>
          )}

          <div className="hidden md:flex items-center gap-1.5 pl-1">
            <Volume2 className="w-3.5 h-3.5 opacity-70" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="focus-slider w-14"
              aria-label="Volume"
            />
          </div>

          {currentTrack?.source === 'youtube' && (
            <button
              onClick={() => setShowVideo((v) => !v)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              title="Toggle YouTube player"
            >
              {showVideo ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      )}
    </>
  );
}
