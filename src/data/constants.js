export const QUOTES = [
  { text: 'Quiet the mind, and the work will flow.', author: 'RienvaStudy' },
  { text: 'Small, unhurried steps build remarkable things.', author: 'RienvaStudy' },
  { text: 'Deep focus is a form of self-kindness.', author: 'RienvaStudy' },
  { text: 'One hour of presence outweighs ten hours of distraction.', author: 'RienvaStudy' },
  { text: 'Let the world rush; your desk is a sanctuary.', author: 'RienvaStudy' },
  { text: 'Consistency is gentler and stronger than intensity.', author: 'RienvaStudy' },
  { text: 'Begin where you are. Breathe. Write the next line.', author: 'RienvaStudy' },
  { text: 'Clarity arrives when you give one thing your full attention.', author: 'RienvaStudy' },
  { text: 'Discipline is remembering what you truly want.', author: 'RienvaStudy' },
  { text: 'Progress loves a calm and steady rhythm.', author: 'RienvaStudy' },
];

export const ACCENT_COLORS = [
  { id: 'indigo', name: 'Twilight Indigo', hex: '#818cf8' },
  { id: 'amber', name: 'Warm Amber', hex: '#f59e0b' },
  { id: 'emerald', name: 'Sage Emerald', hex: '#34d399' },
  { id: 'rose', name: 'Soft Rose', hex: '#fb7185' },
  { id: 'sky', name: 'Misty Sky', hex: '#38bdf8' },
  { id: 'violet', name: 'Calm Lavender', hex: '#a78bfa' },
];

export const FONT_OPTIONS = [
  { id: 'jakarta', name: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans', -apple-system, sans-serif" },
  { id: 'serif', name: 'Instrument Serif', family: "'Instrument Serif', Georgia, serif" },
  { id: 'mono', name: 'JetBrains Mono', family: "'JetBrains Mono', monospace" },
  { id: 'system', name: 'Clean System', family: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif" },
];

export const TIMER_MODES = [
  { id: 'pomodoro', label: 'Pomodoro', sub: '25/5', minutes: 25, breakMinutes: 5 },
  { id: 'deep', label: 'Deep Work', sub: '50/10', minutes: 50, breakMinutes: 10 },
  { id: 'long', label: 'Long Session', sub: '90m', minutes: 90, breakMinutes: 15 },
  { id: 'short', label: 'Break', sub: '5m', minutes: 5, breakMinutes: 5 },
  { id: 'custom', label: 'Custom', sub: 'Set', minutes: 35, breakMinutes: 7 },
];

export const ALARM_SOUNDS = [
  { id: 'chime', name: 'Soft Chime' },
  { id: 'bell', name: 'Crystal Bell' },
  { id: 'gong', name: 'Warm Gong' },
  { id: 'marimba', name: 'Gentle Marimba' },
];

export const SCENE_CATEGORIES = ['All', 'Favorites', 'Study', 'Nature', 'City', 'Weather', 'Relax'];

export const SCENES = [
  // Study Spaces (10)
  { id: 'cozy-study', name: 'Cozy Study Room', category: 'Study', tag: 'Warm' },
  { id: 'minimal-white', name: 'Minimal White Desk', category: 'Study', tag: 'Light' },
  { id: 'dark-workspace', name: 'Dark Workspace', category: 'Study', tag: 'Dark' },
  { id: 'rgb-gaming', name: 'RGB Gaming Desk', category: 'Study', tag: 'Neon' },
  { id: 'modern-home-office', name: 'Modern Home Office', category: 'Study', tag: 'Clean' },
  { id: 'luxury-office', name: 'Luxury Office', category: 'Study', tag: 'Sleek' },
  { id: 'university-classroom', name: 'University Classroom', category: 'Study', tag: 'Campus' },
  { id: 'university-library', name: 'University Library', category: 'Study', tag: 'Quiet' },
  { id: 'book-cafe', name: 'Book Café', category: 'Study', tag: 'Cozy' },
  { id: 'vintage-reading', name: 'Vintage Reading Room', category: 'Study', tag: 'Classic' },

  // Nature (10)
  { id: 'forest-cabin', name: 'Forest Cabin', category: 'Nature', tag: 'Pine' },
  { id: 'rainy-forest', name: 'Rainy Forest', category: 'Nature', tag: 'Mist' },
  { id: 'mountain-cabin', name: 'Mountain Cabin', category: 'Nature', tag: 'Alpine' },
  { id: 'snow-mountains', name: 'Snow Mountains', category: 'Nature', tag: 'Peak' },
  { id: 'lake-view', name: 'Lake View', category: 'Nature', tag: 'Calm' },
  { id: 'waterfall', name: 'Waterfall', category: 'Nature', tag: 'Flow' },
  { id: 'green-hills', name: 'Green Hills', category: 'Nature', tag: 'Meadow' },
  { id: 'sakura-garden', name: 'Sakura Garden', category: 'Nature', tag: 'Bloom' },
  { id: 'lavender-field', name: 'Lavender Field', category: 'Nature', tag: 'Purple' },
  { id: 'bamboo-forest', name: 'Bamboo Forest', category: 'Nature', tag: 'Zen' },

  // City (10)
  { id: 'night-city', name: 'Night City', category: 'City', tag: 'Glow' },
  { id: 'rooftop-workspace', name: 'Rooftop Workspace', category: 'City', tag: 'Sky' },
  { id: 'tokyo-street', name: 'Tokyo Street', category: 'City', tag: 'Neon' },
  { id: 'paris-cafe', name: 'Paris Café', category: 'City', tag: 'Chic' },
  { id: 'ny-apartment', name: 'New York Apartment', category: 'City', tag: 'Loft' },
  { id: 'london-library', name: 'London Library', category: 'City', tag: 'Study' },
  { id: 'seoul-study', name: 'Seoul Study Room', category: 'City', tag: 'Modern' },
  { id: 'modern-apartment', name: 'Modern Apartment', category: 'City', tag: 'Home' },
  { id: 'penthouse-office', name: 'Penthouse Office', category: 'City', tag: 'View' },
  { id: 'skyline-view', name: 'Skyline View', category: 'City', tag: 'Horizon' },

  // Weather (8)
  { id: 'rainy-window', name: 'Rainy Window', category: 'Weather', tag: 'Rain' },
  { id: 'thunderstorm', name: 'Thunderstorm', category: 'Weather', tag: 'Storm' },
  { id: 'snowfall', name: 'Snowfall', category: 'Weather', tag: 'Winter' },
  { id: 'autumn-leaves', name: 'Autumn Leaves', category: 'Weather', tag: 'Fall' },
  { id: 'spring-morning', name: 'Spring Morning', category: 'Weather', tag: 'Fresh' },
  { id: 'summer-evening', name: 'Summer Evening', category: 'Weather', tag: 'Gold' },
  { id: 'foggy-morning', name: 'Foggy Morning', category: 'Weather', tag: 'Mist' },
  { id: 'cloudy-day', name: 'Cloudy Day', category: 'Weather', tag: 'Soft' },

  // Relax (10)
  { id: 'beach-sunset', name: 'Beach Sunset', category: 'Relax', tag: 'Sunset' },
  { id: 'ocean-view', name: 'Ocean View', category: 'Relax', tag: 'Waves' },
  { id: 'fireplace-room', name: 'Fireplace Room', category: 'Relax', tag: 'Warm' },
  { id: 'candle-room', name: 'Candle Light Room', category: 'Relax', tag: 'Glow' },
  { id: 'moonlight-balcony', name: 'Moonlight Balcony', category: 'Relax', tag: 'Night' },
  { id: 'starry-night', name: 'Starry Night', category: 'Relax', tag: 'Stars' },
  { id: 'desert-camp', name: 'Desert Camp', category: 'Relax', tag: 'Dusk' },
  { id: 'northern-lights', name: 'Northern Lights', category: 'Relax', tag: 'Aurora' },
  { id: 'cozy-attic', name: 'Cozy Attic', category: 'Relax', tag: 'Quiet' },
  { id: 'meditation-room', name: 'Silent Meditation Room', category: 'Relax', tag: 'Peace' },
];

export const AMBIENT_SOUNDS = [
  { id: 'rain', name: 'Rain', icon: 'CloudRain' },
  { id: 'heavyrain', name: 'Heavy Rain', icon: 'CloudDrizzle' },
  { id: 'thunder', name: 'Thunder', icon: 'CloudLightning' },
  { id: 'ocean', name: 'Ocean Waves', icon: 'Waves' },
  { id: 'river', name: 'River', icon: 'Droplets' },
  { id: 'waterfall', name: 'Waterfall', icon: 'Droplet' },
  { id: 'fireplace', name: 'Fireplace', icon: 'Flame' },
  { id: 'wind', name: 'Wind', icon: 'Wind' },
  { id: 'birds', name: 'Forest Birds', icon: 'Bird' },
  { id: 'crickets', name: 'Crickets', icon: 'Bug' },
  { id: 'keyboard', name: 'Keyboard Typing', icon: 'Keyboard' },
  { id: 'cafe', name: 'Café Noise', icon: 'Coffee' },
  { id: 'library', name: 'Library Silence', icon: 'BookOpen' },
  { id: 'train', name: 'Train Ambience', icon: 'TrainFront' },
  { id: 'airplane', name: 'Airplane Cabin', icon: 'Plane' },
  { id: 'whitenoise', name: 'White Noise', icon: 'Radio' },
  { id: 'brownnoise', name: 'Brown Noise', icon: 'AudioLines' },
  { id: 'pinknoise', name: 'Pink Noise', icon: 'Activity' },
  { id: 'fan', name: 'Fan Sound', icon: 'Fan' },
  { id: 'clock', name: 'Clock Ticking', icon: 'Clock' },
];

export const MUSIC_TRACKS = [
  { id: 'lofi-beats', title: 'Lo-fi Beats', artist: 'RienvaStudy Original · Royalty-Free', bpm: 74, chords: [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 293.66, 392.0]] },
  { id: 'chill-study', title: 'Chill Study', artist: 'RienvaStudy Original · Royalty-Free', bpm: 68, chords: [[293.66, 349.23, 440.0, 523.25], [246.94, 293.66, 392.0, 493.88], [220.0, 261.63, 329.63, 440.0], [196.0, 246.94, 329.63, 392.0]] },
  { id: 'soft-piano', title: 'Soft Piano', artist: 'RienvaStudy Original · Royalty-Free', bpm: 60, chords: [[261.63, 311.13, 392.0, 466.16], [207.65, 261.63, 311.13, 392.0], [174.61, 207.65, 261.63, 349.23], [196.0, 233.08, 293.66, 392.0]] },
  { id: 'jazz-cafe', title: 'Jazz Café', artist: 'RienvaStudy Original · Royalty-Free', bpm: 78, chords: [[329.63, 392.0, 493.88, 587.33], [261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 440.0], [246.94, 293.66, 369.99, 493.88]] },
  { id: 'acoustic-guitar', title: 'Acoustic Guitar', artist: 'RienvaStudy Original · Royalty-Free', bpm: 72, chords: [[220.0, 277.18, 329.63, 440.0], [196.0, 246.94, 293.66, 392.0], [174.61, 220.0, 261.63, 349.23], [164.81, 196.0, 246.94, 329.63]] },
  { id: 'nature-ambience', title: 'Nature Ambience', artist: 'RienvaStudy Original · Royalty-Free', bpm: 54, chords: [[246.94, 293.66, 369.99, 493.88], [220.0, 261.63, 329.63, 440.0], [196.0, 246.94, 293.66, 392.0], [185.0, 220.0, 277.18, 369.99]] },
  { id: 'deep-focus', title: 'Deep Focus', artist: 'RienvaStudy Original · Royalty-Free', bpm: 58, chords: [[196.0, 246.94, 293.66, 369.99], [164.81, 207.65, 246.94, 329.63], [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 293.66, 392.0]] },
  { id: 'calm-meditation', title: 'Calm Meditation', artist: 'RienvaStudy Original · Royalty-Free', bpm: 48, chords: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [196.0, 246.94, 293.66], [261.63, 329.63, 392.0]] },
  { id: 'ambient-space', title: 'Ambient Space', artist: 'RienvaStudy Original · Royalty-Free', bpm: 50, chords: [[130.81, 196.0, 261.63, 392.0], [146.83, 220.0, 293.66, 440.0], [164.81, 246.94, 329.63, 493.88], [130.81, 196.0, 261.63, 392.0]] },
  { id: 'relaxing-instrumental', title: 'Relaxing Instrumental', artist: 'RienvaStudy Original · Royalty-Free', bpm: 64, chords: [[293.66, 369.99, 440.0, 554.37], [246.94, 293.66, 369.99, 493.88], [196.0, 246.94, 293.66, 392.0], [220.0, 277.18, 329.63, 440.0]] },
  { id: 'classical-piano', title: 'Classical Piano', artist: 'RienvaStudy Original · Royalty-Free', bpm: 66, chords: [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]] },
  { id: 'classical-orchestra', title: 'Classical Orchestra', artist: 'RienvaStudy Original · Royalty-Free', bpm: 56, chords: [[220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23], [261.63, 329.63, 392.0, 523.25], [196.0, 246.94, 293.66, 392.0]] },
  { id: 'binaural-focus', title: 'Binaural Focus', artist: 'RienvaStudy Original · Royalty-Free', bpm: 46, chords: [[200.0, 210.0, 300.0], [180.0, 190.0, 270.0], [196.0, 206.0, 294.0], [200.0, 210.0, 300.0]] },
  { id: 'soft-synthwave', title: 'Soft Synthwave', artist: 'RienvaStudy Original · Royalty-Free', bpm: 84, chords: [[220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [261.63, 329.63, 392.0, 493.88], [196.0, 246.94, 293.66, 392.0]] },
  { id: 'chill-electronic', title: 'Chill Electronic', artist: 'RienvaStudy Original · Royalty-Free', bpm: 82, chords: [[246.94, 311.13, 369.99, 493.88], [220.0, 277.18, 329.63, 415.3], [196.0, 246.94, 293.66, 369.99], [164.81, 207.65, 246.94, 329.63]] },
  { id: 'sleep-music', title: 'Sleep Music', artist: 'RienvaStudy Original · Royalty-Free', bpm: 44, chords: [[174.61, 220.0, 261.63], [164.81, 196.0, 246.94], [146.83, 174.61, 220.0], [130.81, 164.81, 196.0]] },
  { id: 'zen-garden', title: 'Zen Garden', artist: 'RienvaStudy Original · Royalty-Free', bpm: 52, chords: [[293.66, 329.63, 440.0], [261.63, 293.66, 392.0], [220.0, 261.63, 329.63], [293.66, 329.63, 440.0]] },
  { id: 'peaceful-strings', title: 'Peaceful Strings', artist: 'RienvaStudy Original · Royalty-Free', bpm: 58, chords: [[261.63, 329.63, 392.0, 493.88], [196.0, 246.94, 293.66, 392.0], [220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23]] },
  { id: 'calm-guitar', title: 'Calm Guitar', artist: 'RienvaStudy Original · Royalty-Free', bpm: 70, chords: [[246.94, 293.66, 369.99], [196.0, 246.94, 293.66], [293.66, 369.99, 440.0], [220.0, 277.18, 329.63]] },
  { id: 'morning-coffee', title: 'Morning Coffee', artist: 'RienvaStudy Original · Royalty-Free', bpm: 76, chords: [[293.66, 349.23, 440.0, 523.25], [196.0, 246.94, 293.66, 349.23], [261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0]] },
];
