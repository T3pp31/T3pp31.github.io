import { cpSync, copyFileSync, rmSync } from 'node:fs';

rmSync('app', { recursive: true, force: true });
cpSync('dist/app', 'app', { recursive: true });
copyFileSync('dist/index.html', 'index.html');
console.log('Copied dist/index.html and dist/app for GitHub Pages.');
