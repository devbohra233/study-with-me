import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SCENES } from '../data/constants';

const SCENE_PHOTOS = {
  'cozy-study':
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1920&q=80',
  'rainy-window':
    'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1920&q=80',
  'coffee-shop':
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1920&q=80',
  library:
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1920&q=80',
  'night-workspace':
    'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1920&q=80',
  'forest-cabin':
    'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1920&q=80',
  'beach-sunset':
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
  'mountain-view':
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80',
  'minimal-white':
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1920&q=80',
  'dark-workspace':
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1920&q=80',
};

export default function BackgroundScene({ sceneId = 'cozy-study', isLightTheme = false }) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Preload all 10 scene photographs for instant switching
  useEffect(() => {
    SCENES.forEach((scene) => {
      const url = SCENE_PHOTOS[scene.id];
      if (url) {
        const img = new Image();
        img.src = url;
      }
    });
  }, []);

  // Subtle mouse-move parallax effect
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
            animate={{ scale: [1.02, 1.07, 1.02] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              transition: 'transform 0.25s ease-out',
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

      {/* Subtle dark/light overlay for readability */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          effectiveLight ? 'bg-white/35' : 'bg-black/45'
        }`}
      />
    </div>
  );
}
