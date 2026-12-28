# RienvaStudy

A calm, distraction-free **Study With Me** web application built with React, Vite, Tailwind CSS, Framer Motion, and Lucide Icons.

## Features

- **Pomodoro Timer**: 25/5 Focus, 50/10 Deep Work, 90-Minute Session, and Custom Timer with circular progress animation, auto-start options, browser notifications, and procedural alarm chimes.
- **Auto Focus Session**: Clicking **Start** transitions into a distraction-free fullscreen Focus Session; exit via `ESC`, timer completion, or **Back to Dashboard** at the top of the screen.
- **10 Atmosphere Scenes**: High-resolution photographic backgrounds with smooth crossfade transitions, subtle parallax, and `localStorage` persistence.
- **Ambient Soundscapes**: Procedural Web Audio API engine for Rain, Thunder, Fireplace, Ocean Waves, Forest Birds, Café Noise, Wind, and White Noise — each with individual play/pause and volume sliders.
- **Instrumental Music Player**: Built-in relaxing instrumental playlists with Play/Pause, Next/Previous, Shuffle, Repeat, and Volume control.
- **Productivity Tools**: Session Tasks (todo list), Quick Notes with auto-save, and Study Stats (today's focus, weekly focus, completed sessions, daily streak) persisted in `localStorage`.
- **Customization & Shortcuts**: Dark/Light theme, accent color picker, and keyboard shortcuts (`Space` = Start/Pause, `R` = Reset, `F` = Focus Mode, `ESC` = Exit Focus Session).

## Getting Started

### Installation

```bash
npm install
```

### Local Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Deployment

### Vercel
Includes `vercel.json` for SPA routing.
```bash
npm i -g vercel
vercel
```

### Netlify
Includes `netlify.toml` configured with `npm run build` and `dist` publish directory.

### GitHub Pages
Includes `.github/workflows/deploy.yml` for automated builds and deployment on push to `main`.
