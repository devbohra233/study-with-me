export const QUOTES = [
  { text: 'Quiet the mind, and the work will flow.', author: 'FocusFlow' },
  { text: 'Small, unhurried steps build remarkable things.', author: 'FocusFlow' },
  { text: 'Deep focus is a form of self-kindness.', author: 'FocusFlow' },
  { text: 'One hour of presence outweighs ten hours of distraction.', author: 'FocusFlow' },
  { text: 'Let the world rush; your desk is a sanctuary.', author: 'FocusFlow' },
  { text: 'Consistency is gentler and stronger than intensity.', author: 'FocusFlow' },
  { text: 'Begin where you are. Breathe. Write the next line.', author: 'FocusFlow' },
  { text: 'Clarity arrives when you give one thing your full attention.', author: 'FocusFlow' },
];

export const ACCENT_COLORS = [
  { id: 'indigo', name: 'Twilight Indigo', hex: '#818cf8' },
  { id: 'amber', name: 'Warm Amber', hex: '#f59e0b' },
  { id: 'emerald', name: 'Sage Emerald', hex: '#34d399' },
  { id: 'rose', name: 'Soft Rose', hex: '#fb7185' },
  { id: 'sky', name: 'Misty Sky', hex: '#38bdf8' },
  { id: 'violet', name: 'Calm Lavender', hex: '#a78bfa' },
];

export const POMODORO_PRESETS = [
  { id: '25-5', label: '25/5 Focus', focus: 25, break: 5 },
  { id: '50-10', label: '50/10 Deep Work', focus: 50, break: 10 },
  { id: '90-15', label: '90 Min Session', focus: 90, break: 15 },
  { id: 'custom', label: 'Custom', focus: 35, break: 7 },
];

export const ALARM_SOUNDS = [
  { id: 'chime', name: 'Soft Chime' },
  { id: 'bell', name: 'Crystal Bell' },
  { id: 'gong', name: 'Warm Gong' },
  { id: 'marimba', name: 'Gentle Marimba' },
];

export const SCENES = [
  { id: 'cozy-study', name: 'Cozy Study Room', tag: 'Warm Lamp' },
  { id: 'rainy-window', name: 'Rainy Window', tag: 'Drizzle' },
  { id: 'coffee-shop', name: 'Coffee Shop', tag: 'Espresso' },
  { id: 'library', name: 'Library', tag: 'Quiet' },
  { id: 'night-workspace', name: 'Night Workspace', tag: 'Midnight' },
  { id: 'forest-cabin', name: 'Forest Cabin', tag: 'Pine' },
  { id: 'beach-sunset', name: 'Beach Sunset', tag: 'Horizon' },
  { id: 'mountain-view', name: 'Mountain View', tag: 'Alpine' },
  { id: 'minimal-white', name: 'Minimal White Desk', tag: 'Light' },
  { id: 'dark-workspace', name: 'Dark Workspace', tag: 'Minimal' },
];

export const AMBIENT_SOUNDS = [
  { id: 'rain', name: 'Rain', icon: 'CloudRain' },
  { id: 'thunder', name: 'Thunder', icon: 'CloudLightning' },
  { id: 'fireplace', name: 'Fireplace', icon: 'Flame' },
  { id: 'ocean', name: 'Ocean Waves', icon: 'Waves' },
  { id: 'birds', name: 'Forest Birds', icon: 'Bird' },
  { id: 'cafe', name: 'Café Noise', icon: 'Coffee' },
  { id: 'wind', name: 'Wind', icon: 'Wind' },
  { id: 'whitenoise', name: 'White Noise', icon: 'Radio' },
];

export const MUSIC_TRACKS = [
  {
    id: 'midnight-rhodes',
    title: 'Midnight Rhodes',
    artist: 'FocusFlow Ensemble',
    bpm: 72,
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  {
    id: 'kyoto-rain',
    title: 'Rainy Kyoto Piano',
    artist: 'FocusFlow Ensemble',
    bpm: 64,
    chords: [
      [293.66, 349.23, 440.0, 523.25],
      [246.94, 293.66, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0],
      [196.0, 246.94, 329.63, 392.0],
    ],
  },
  {
    id: 'warm-tape',
    title: 'Warm Tape Pad',
    artist: 'FocusFlow Ensemble',
    bpm: 60,
    chords: [
      [261.63, 311.13, 392.0, 466.16],
      [207.65, 261.63, 311.13, 392.0],
      [174.61, 207.65, 261.63, 349.23],
      [196.0, 233.08, 293.66, 392.0],
    ],
  },
  {
    id: 'library-study',
    title: 'Library Acoustic',
    artist: 'FocusFlow Ensemble',
    bpm: 76,
    chords: [
      [329.63, 392.0, 493.88, 587.33],
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0],
      [246.94, 293.66, 369.99, 493.88],
    ],
  },
];
