import { spawn } from 'node:child_process';
import { cp } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

// `output: standalone` requires static assets and public files next to server.js.
await cp(resolve(root, '.next/static'), resolve(root, '.next/standalone/.next/static'), {
  recursive: true,
});
await cp(resolve(root, 'public'), resolve(root, '.next/standalone/public'), { recursive: true });

const child = spawn(process.execPath, [resolve(root, '.next/standalone/server.js')], {
  cwd: resolve(root, '.next/standalone'),
  env: {
    ...process.env,
    HOSTNAME: process.env.HOST || process.env.HOSTNAME || '0.0.0.0',
    PORT: process.env.PORT || '3000',
  },
  stdio: 'inherit',
});
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => child.kill(signal));
}
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
