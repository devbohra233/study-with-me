// Curated copyright-safe / official YouTube study streams & built-in tracks
// Users can also search live via official YouTube Data API v3 (if VITE_YOUTUBE_API_KEY is set)
// or paste any official YouTube video URL / ID to play via the official YouTube IFrame Player API.

export const YT_CURATED_CATALOG = [
  {
    id: 'jfKfPfyJRdk',
    source: 'youtube',
    title: 'lofi hip hop radio — beats to relax/study to',
    artist: 'Lofi Girl',
    duration: 'LIVE',
    category: 'Lo-fi',
    cover: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg',
  },
  {
    id: '4xDzrJKXOOY',
    source: 'youtube',
    title: 'synthwave radio — beats to chill/game to',
    artist: 'Lofi Girl',
    duration: 'LIVE',
    category: 'Chill',
    cover: 'https://i.ytimg.com/vi/4xDzrJKXOOY/mqdefault.jpg',
  },
  {
    id: 'lTRiuFIWV54',
    source: 'youtube',
    title: '1 A.M Study Session — lofi hip hop mix',
    artist: 'Lofi Girl',
    duration: '1:01:02',
    category: 'Lo-fi',
    cover: 'https://i.ytimg.com/vi/lTRiuFIWV54/mqdefault.jpg',
  },
  {
    id: 'sjkrrmBnpGE',
    source: 'youtube',
    title: 'Ambient Study Music to Concentrate',
    artist: 'Quiet Quest',
    duration: '3:00:00',
    category: 'Ambient',
    cover: 'https://i.ytimg.com/vi/sjkrrmBnpGE/mqdefault.jpg',
  },
  {
    id: 'n61ULEU7CO0',
    source: 'youtube',
    title: 'Best of lofi hip hop 2021 — beats to relax/study',
    artist: 'Lofi Girl',
    duration: '1:59:59',
    category: 'Lo-fi',
    cover: 'https://i.ytimg.com/vi/n61ULEU7CO0/mqdefault.jpg',
  },
  {
    id: 'mPZkdNFkNps',
    source: 'youtube',
    title: 'Rain Sound on Window with Thunder Sounds',
    artist: 'Relaxing Ambience',
    duration: '8:00:00',
    category: 'Nature',
    cover: 'https://i.ytimg.com/vi/mPZkdNFkNps/mqdefault.jpg',
  },
  {
    id: '77ZozI0rw7w',
    source: 'youtube',
    title: 'Deep Focus Piano Music for Studying',
    artist: 'Soothing Relaxation',
    duration: '3:02:14',
    category: 'Piano',
    cover: 'https://i.ytimg.com/vi/77ZozI0rw7w/mqdefault.jpg',
  },
  {
    id: '4oStw0r33so',
    source: 'youtube',
    title: 'Calm Jazz Café Instrumental',
    artist: 'Cafe Music BGM',
    duration: '2:15:30',
    category: 'Jazz',
    cover: 'https://i.ytimg.com/vi/4oStw0r33so/mqdefault.jpg',
  },
];

export function extractYouTubeId(input) {
  const trimmed = (input || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function formatIsoDuration(iso) {
  if (!iso) return '—';
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '—';
  const h = parseInt(m[1] || '0', 10);
  const min = parseInt(m[2] || '0', 10);
  const sec = parseInt(m[3] || '0', 10);
  if (h > 0) return `${h}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${min}:${String(sec).padStart(2, '0')}`;
}
