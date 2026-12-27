import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SCENES } from '../data/constants';

const SCENE_PHOTOS = {
  'cozy-study':
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1920&q=80',
  'rainy-window':
    'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1920&q=80',
  library:
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1920&q=80',
  'coffee-shop':
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1920&q=80',
  'forest-cabin':
    'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1920&q=80',
  'mountain-view':
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80',
  'beach-sunset':
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
  'night-workspace':
    'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1920&q=80',
  'minimal-white':
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1920&q=80',
  'dark-workspace':
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1920&q=80',
};

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 94}%`,
  top: `${(i * 29 + 9) % 90}%`,
  size: (i % 3) + 2,
  duration: 11 + (i % 5) * 3,
  delay: (i % 6) * 0.9,
}));

export default function BackgroundScene({
  sceneId = 'cozy-study',
  isLightTheme = false,
  blurred = false,
}) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    SCENES.forEach((scene) => {
      const url = SCENE_PHOTOS[scene.id];
      if (url) {
        const img = new Image();
        img.src = url;
      }
    });
  }, []);

  useEffect(() => {
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -14;
      const ny = (e.clientY / window.innerHeight - 0.5) * -10;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const effectiveLight = sceneId === 'minimal-white' || isLightTheme;
  const photoUrl = SCENE_PHOTOS[sceneId] || SCENE_PHOTOS['cozy-study'];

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
              scale: blurred ? 1.1 : [1.02, 1.07, 1.02],
              filter: blurred ? 'blur(10px)' : 'blur(0px)',
            }}
            transition={{
              scale: blurred
                ? { duration: 0.6, ease: 'easeOut' }
                : { duration: 28, repeat: Infinity, ease: 'easeInOut' },
              filter: { duration: 0.55, ease: 'easeInOut' },
            }}
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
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

      {/* Subtle dark/light overlay for crisp readability */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          blurred
            ? effectiveLight
              ? 'bg-white/40'
              : 'bg-black/55'
            : effectiveLight
            ? 'bg-white/30'
            : 'bg-black/42'
        }`}
      />

      {/* Slow floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            className={`absolute rounded-full ${effectiveLight ? 'bg-slate-700/20' : 'bg-white/25'}`}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={{
              y: [0, -26, 0],
              x: [0, 8, 0],
              opacity: [0.15, 0.55, 0.15],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  );
}
