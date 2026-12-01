import localFont from 'next/font/local';
import { BrowserEffects } from '@/components/browser-effects.jsx';
import { pageMetadata, publicUrl } from '@/src/server/metadata.js';
import '@/public/style.css';

const jetbrains = localFont({
  src: '../public/fonts/jetbrains-mono-latin-variable.woff2',
  variable: '--font-jetbrains',
  weight: '100 800',
  style: 'normal',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
  fallback: ['SFMono-Regular', 'Consolas', 'monospace'],
});

const spaceGrotesk = localFont({
  src: '../public/fonts/space-grotesk-latin-variable.woff2',
  variable: '--font-space',
  weight: '300 700',
  style: 'normal',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

export const metadata = {
  ...pageMetadata(
    'The open intelligence model family',
    'Meet MindLarp Larp 1 and Larp 1 Code: two AI models for everyday work and deeper reasoning. Coming soon — start a chat or build with one simple API.',
  ),
  metadataBase: new URL(publicUrl()),
  title: { default: 'The open intelligence model family · MindLarp', template: '%s · MindLarp' },
  icons: { icon: '/mindlarp-mark.svg' },
  manifest: '/manifest.webmanifest',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#030905' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jetbrains.variable} ${spaceGrotesk.variable}`}>
      <body>
        {children}
        <BrowserEffects />
      </body>
    </html>
  );
}
