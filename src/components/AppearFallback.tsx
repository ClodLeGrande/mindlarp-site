'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function AppearFallback() {
  const pathname = usePathname();

  useEffect(() => {
    const appears = Array.from(document.querySelectorAll('.appear'));
    const heroPhoto = document.querySelector('.hero-photo');
    const cleanups: Array<() => void> = [];

    appears.forEach((el) => {
      const onEnd = () => el.classList.add('is-in');
      el.addEventListener('animationend', onEnd, { once: true });
      cleanups.push(() => el.removeEventListener('animationend', onEnd));
    });

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        let anyActive = false;
        appears.forEach((el) => {
          if (typeof el.getAnimations === 'function') {
            const anims = el.getAnimations();
            for (let i = 0; i < anims.length; i += 1) {
              if (anims[i].playState === 'running' || anims[i].playState === 'finished') {
                anyActive = true;
                break;
              }
            }
          }
        });
        if (!anyActive) {
          appears.forEach((el) => el.classList.add('is-in'));
          if (heroPhoto) {
            heroPhoto.classList.add('is-in');
          }
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}
