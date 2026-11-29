import { fork, spawn } from 'node:child_process';

const api = fork('src/index.ts', { cwd: 'server', execArgv: ['--watch'] });
let client;
let stopping = false;

const startupTimeout = setTimeout(() => {
  console.error('The API did not report a successful startup within 15 seconds.');
  stop(1);
}, 15_000);

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  clearTimeout(startupTimeout);
  client?.kill();
  api.kill();
  if (api.connected) api.disconnect();
}

function onError(error) {
  console.error(error.message);
  stop(1);
}

api.on('error', onError);
api.on('exit', (code) => stop(code || 1));
api.on('message', (message) => {
  if (message?.type === 'api-failed') return onError(message);
  if (message !== 'api-ready' || stopping || client) return;

  clearTimeout(startupTimeout);
  client = spawn('node_modules/.bin/ng', ['serve'], { cwd: 'client', stdio: 'inherit' });
  client.on('error', onError);
  client.on('exit', (code) => stop(code ?? 1));
});

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));
