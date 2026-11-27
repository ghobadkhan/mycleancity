import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import browserSync from 'browser-sync';
import chokidar from 'chokidar';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 8000);
const buildTimeout = Number(process.env.BUILD_TIMEOUT ?? 2000);
const npm = process.env.NPM ?? 'npm';
const server = browserSync.create();
const watcher = chokidar.watch(resolve(root, 'src'), { ignoreInitial: true });
let buildProcess;
let building = false;
let pending = false;
let stopping = false;
let started = false;
let buildTimeoutId;

function build() {
  console.log('Building site...');
  return new Promise((resolveBuild, reject) => {
    buildProcess = spawn(npm, ['run', 'build'], { cwd: root, stdio: 'inherit' });
    buildProcess.once('error', reject);
    buildProcess.once('close', (code, signal) => {
      buildProcess = undefined;
      resolveBuild(code === 0 && !signal);
    });
  });
}

async function rebuild() {
  if (building || stopping || !started) return;
  building = true;
  buildTimeoutId = undefined;
  try {
    while (pending && !stopping) {
      pending = false;
      if (await build()) {
        if (!stopping) server.reload();
      } else if (!stopping) {
        console.error('Build failed; waiting for the next source change.');
      }
    }
  } catch (error) {
    console.error('Unable to run build:', error);
    await stop(1);
  } finally {
    building = false;
  }
}

async function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  if (buildProcess) buildProcess.kill();
  if (buildTimeoutId) clearTimeout(buildTimeoutId);
  await watcher.close();
  server.exit();
}



process.on('SIGINT', () => void stop(0));
process.on('SIGTERM', () => void stop(0));
watcher.on('all', () => {
  pending = true;
  if (buildTimeoutId) clearTimeout(buildTimeoutId);
  buildTimeoutId = setTimeout(() => void rebuild(), buildTimeout);
});
watcher.on('error', (error) => {
  console.error('Source watcher failed:', error);
  void stop(1);
});

try {
  await new Promise((resolveReady) => watcher.once('ready', resolveReady));
  if (!stopping && !await build()) throw new Error('Initial build failed.');
  if (!stopping) {
    await new Promise((resolveServer, reject) => {
      server.init({
        server: resolve(root, 'dist'),
        port,
        listen: '127.0.0.1',
        open: false,
        ui: false,
        notify: false,
        logPrefix: 'My Clean City',
      }, (error) => error ? reject(error) : resolveServer());
    });
    started = true;
    console.log('Watching src/ for changes. Press Ctrl+C to stop.');
    if (pending) void rebuild();
  }
} catch (error) {
  if (!stopping) {
    console.error('Development server failed:', error);
    await stop(1);
  }
}