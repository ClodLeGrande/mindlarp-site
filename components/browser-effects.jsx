'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { initializePage } from '@/public/app.js';
import { startAnimations } from '@/public/animations.js';
import { initSettings } from '@/public/settings.js';
import { initSound } from '@/public/sound.js';
import { initCursor } from '@/public/cursor.js';
import { runBoot } from '@/public/boot.js';
import { initTerminal } from '@/public/terminal.js';
import { initHud } from '@/public/hud.js';

export function BrowserEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const cleanups = [];
    cleanups.push(initSettings());
    cleanups.push(initSound());
    cleanups.push(initCursor());
    cleanups.push(initializePage());
    cleanups.push(initHud());

    const heroReady = runBoot();
    cleanups.push(startAnimations({ heroReady }));
    document.querySelectorAll('[data-terminal]').forEach((node) => {
      cleanups.push(initTerminal(node, { heroReady }));
    });

    let sceneRoot = null;
    let sceneLayer = null;
    let cancelled = false;
    if (pathname === '/') {
      import('@/components/hero-scene.jsx').then(({ HeroScene }) => {
        if (cancelled) return;
        sceneLayer = document.createElement('div');
        sceneLayer.className = 'scene-layer';
        sceneLayer.setAttribute('aria-hidden', 'true');
        document.body.append(sceneLayer);
        sceneRoot = createRoot(sceneLayer);
        sceneRoot.render(<HeroScene />);
      });
    }

    return () => {
      cancelled = true;
      cleanups.forEach((cleanup) => cleanup?.());
      if (sceneRoot) sceneRoot.unmount();
      if (sceneLayer) sceneLayer.remove();
    };
  }, [pathname]);

  return null;
}
