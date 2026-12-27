import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SCENE_PHOTOS = {
  // Study Spaces
  'cozy-study': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1920&q=80',
  'minimal-white': 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1920&q=80',
  'dark-workspace': 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1920&q=80',
  'rgb-gaming': 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1920&q=80',
  'modern-home-office': 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1920&q=80',
  'luxury-office': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80',
  'university-classroom': 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1920&q=80',
  'university-library': 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1920&q=80',
  'book-cafe': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80',
  'vintage-reading': 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1920&q=80',

  // Nature
  'forest-cabin': 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1920&q=80',
  'rainy-forest': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=80',
  'mountain-cabin': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80',
  'snow-mountains': 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80',
  'lake-view': 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80',
  waterfall: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1920&q=80',
  'green-hills': 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=80',
  'sakura-garden': 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1920&q=80',
  'lavender-field': 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=1920&q=80',
  'bamboo-forest': 'https://images.unsplash.com/photo-1425913397330-cf8af2ff40a1?auto=format&fit=crop&w=1920&q=80',

  // City
  'night-city': 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1920&q=80',
  'rooftop-workspace': 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1920&q=80',
  'tokyo-street': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1920&q=80',
  'paris-cafe': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80',
  'ny-apartment': 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1920&q=80',
  'london-library': 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1920&q=80',
  'seoul-study': 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1920&q=80',
  'modern-apartment': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1920&q=80',
  'penthouse-office': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80',
  'skyline-view': 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1920&q=80',

  // Weather
  'rainy-window': 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1920&q=80',
  thunderstorm: 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=1920&q=80',
  snowfall: 'https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=1920&q=80',
  'autumn-leaves': 'https://images.unsplash.com/photo-1507783548227-544c3b8fc065?auto=format&fit=crop&w=1920&q=80',
  'spring-morning': 'https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?auto=format&fit=crop&w=1920&q=80',
  'summer-evening': 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1920&q=80',
  'foggy-morning': 'https://images.unsplash.com/photo-1487621167305-5d248087c724?auto=format&fit=crop&w=1920&q=80',
  'cloudy-day': 'https://images.unsplash.com/photo-1501630834273-4b5604d2ee31?auto=format&fit=crop&w=1920&q=80',

  // Relax
  'beach-sunset': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
  'ocean-view': 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1920&q=80',
  'fireplace-room': 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1920&q=80',
  'candle-room': 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1920&q=80',
  'moonlight-balcony': 'https://images.unsplash.com/photo-1532767153582-b1a0e5145009?auto=format&fit=crop&w=1920&q=80',
  'starry-night': 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1920&q=80',
  'desert-camp': 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1920&q=80',
  'northern-lights': 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1920&q=80',
  'cozy-attic': 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1920&q=80',
  'meditation-room': 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1920&q=80',
};

const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 94}%`,
  top: `${(i * 29 + 9) % 90}%`,
  size: (i % 3) + 2,
  duration: 12 + (i % 5) * 3,
  delay: (i % 6) * 0.9,
}));

export default function BackgroundScene({
  sceneId = 'cozy-study',
  isLightTheme = false,
  blurAmount = 0,
  focusMode = false,
  motionMode = 'animated', // 'static' | 'animated' | 'parallax'
}) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (motionMode !== 'parallax') return;
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -18;
      const ny = (e.clientY / window.innerHeight - 0.5) * -12;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [motionMode]);

  const effectiveLight = sceneId === 'minimal-white' || isLightTheme;
  const photoUrl = SCENE_PHOTOS[sceneId] || SCENE_PHOTOS['cozy-study'];
  const effectiveBlur = focusMode ? Math.max(blurAmount, 6) : blurAmount;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#090b10]">
      <AnimatePresence mode="wait">
        <motion.div
          key={sceneId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <motion.div
            className="w-full h-full"
            animate={{
              scale:
                motionMode === 'static'
                  ? focusMode
                    ? 1.06
                    : 1.02
                  : focusMode
                  ? 1.09
                  : [1.02, 1.07, 1.02],
              filter: `blur(${effectiveBlur}px)`,
            }}
            transition={{
              scale:
                motionMode === 'static' || focusMode
                  ? { duration: 0.6, ease: 'easeOut' }
                  : { duration: 28, repeat: Infinity, ease: 'easeInOut' },
              filter: { duration: 0.45, ease: 'easeInOut' },
            }}
            style={
              motionMode === 'parallax'
                ? {
                    transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                    transition: 'transform 0.2s ease-out',
                  }
                : undefined
            }
          >
            <img
              src={photoUrl}
              alt={sceneId}
              loading="lazy"
              className="w-full h-full object-cover object-center scale-105"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          focusMode
            ? effectiveLight
              ? 'bg-white/35'
              : 'bg-black/52'
            : effectiveLight
            ? 'bg-white/28'
            : 'bg-black/42'
        }`}
      />

      {motionMode !== 'static' && (
        <div className="absolute inset-0 overflow-hidden">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className={`absolute rounded-full ${effectiveLight ? 'bg-slate-700/20' : 'bg-white/25'}`}
              style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
              animate={{ y: [0, -24, 0], x: [0, 8, 0], opacity: [0.15, 0.5, 0.15] }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
