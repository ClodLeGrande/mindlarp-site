'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CHAT_URL, ROUTE_PATHS, type PageRoute } from '@/types';

const NAV_ITEMS: Array<{
  route: PageRoute;
  label: string;
  appearClass: string;
  delay: string;
}> = [
  { route: 'home', label: 'Overview', appearClass: 'appear--scale', delay: '0.06s' },
  { route: 'models', label: 'Models', appearClass: 'appear--soft', delay: '0.10s' },
  { route: 'docs', label: 'Docs', appearClass: 'appear--scale', delay: '0.14s' },
  { route: 'pricing', label: 'Pricing', appearClass: 'appear--soft', delay: '0.18s' },
];

export function Header() {
  const pathname = usePathname() ?? '/';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const desktopQuery = window.matchMedia('(min-width: 901px)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleMediaChange);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (typeof desktopQuery.removeEventListener === 'function') {
        desktopQuery.removeEventListener('change', handleMediaChange);
      }
    };
  }, []);

  return (
    <>
      <div
        className="menu-backdrop"
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />

      <header className="header">
        <Link
          href={ROUTE_PATHS.home}
          className="logo appear appear--scale"
          style={{ ['--d' as string]: '0.04s' }}
          aria-label="MindLarp"
          onClick={() => setMenuOpen(false)}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <g transform="rotate(-30 12 12)">
              <circle cx="7.3" cy="3.2" r="1.45" />
              <rect x="5.5" y="4.7" width="3.6" height="14.6" rx="1.8" />
              <rect x="14.9" y="4.7" width="3.6" height="14.6" rx="1.8" />
              <circle cx="16.7" cy="20.8" r="1.45" />
            </g>
          </svg>
          <span>
            Mind<span className="logo-suffix">Larp</span>
          </span>
        </Link>

        <nav id="site-nav" className="nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const href = ROUTE_PATHS[item.route];
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={item.route}
                href={href}
                className={`nav-link appear ${item.appearClass}${isActive ? ' is-active' : ''}`}
                style={{ ['--d' as string]: item.delay }}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <a
          href={CHAT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-solid header-cta appear appear--scale"
          style={{ ['--d' as string]: '0.16s' }}
        >
          Start Chat
        </a>

        <button
          type="button"
          className="burger appear appear--scale"
          style={{ ['--d' as string]: '0.16s' }}
          aria-controls="site-nav"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="burger-bar" />
          <span className="burger-bar" />
          <span className="burger-bar" />
        </button>
      </header>
    </>
  );
}
