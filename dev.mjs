import { spawn } from 'node:child_process';

const child = spawn(
  process.execPath,
  ['./node_modules/next/dist/bin/next', 'dev', '-p', '3000', '-H', '0.0.0.0'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: '3000',
    },
  }
);

async function prewarmRoutes() {
  const routes = ['/', '/models', '/docs', '/pricing'];
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const res = await fetch('http://127.0.0.1:3000/', { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        await Promise.all(
          routes.slice(1).map((route) =>
            fetch(`http://127.0.0.1:3000${route}`, { signal: AbortSignal.timeout(5000) }).catch(() => {})
          )
        );
        return;
      }
    } catch {
      // Wait for Next.js dev server to bind port 3000
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}

void prewarmRoutes();

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
