import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, writeFile, chmod } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const backendDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = resolve(backendDir, '..');
const sidecarDir = join(rootDir, 'frontend', 'src-tauri', 'binaries');
const distDir = join(backendDir, 'dist');
function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status}`);
  }
}

if (process.platform !== 'linux') {
  throw new Error('The Vidora Tauri sidecar is currently built for Linux only.');
}

const rustInfo = spawnSync('rustc', ['-vV'], { encoding: 'utf8' });
if (rustInfo.status !== 0) throw new Error('rustc is required to build the Tauri sidecar.');
const target = rustInfo.stdout.match(/^host: (.+)$/m)?.[1];
if (!target) throw new Error('Could not determine the Rust host target.');

run('npm', ['run', 'build'], { cwd: backendDir });

const bundledEntry = join(distDir, 'sea-main.cjs');
await build({
  entryPoints: [join(distDir, 'main.js')],
  outfile: bundledEntry,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node24',
  packages: 'bundle',
  external: [
    '@nestjs/microservices',
    '@nestjs/microservices/*',
    '@nestjs/websockets',
    '@nestjs/websockets/*',
    'class-validator',
    'class-transformer',
  ],
  sourcemap: false,
});

await mkdir(sidecarDir, { recursive: true });
const sidecarPath = join(sidecarDir, `vidora-backend-${target}`);
const blobPath = join(distDir, 'sea-prep.blob');
const configPath = join(distDir, 'sea-config.json');
await writeFile(
  configPath,
  JSON.stringify({
    main: bundledEntry,
    output: blobPath,
    disableExperimentalSEAWarning: true,
    useCodeCache: false,
  }),
);

run(process.execPath, ['--experimental-sea-config', configPath], { cwd: backendDir });
await copyFile(process.execPath, sidecarPath);
await chmod(sidecarPath, 0o755);

run(
  'npm',
  [
    'exec',
    '--',
    'postject',
    sidecarPath,
    'NODE_SEA_BLOB',
    blobPath,
    '--sentinel-fuse',
    'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
  ],
  { cwd: backendDir },
);

console.log(`Built ${sidecarPath}`);
