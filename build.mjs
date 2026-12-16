import { build, context } from 'esbuild';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const common = { bundle: true, minify: true, target: 'es2022', charset: 'utf8', define: { __VERSION__: JSON.stringify(version) } };
const card = { ...common, entryPoints: ['src/index.js'], format: 'esm', outfile: 'dist/cat-at-home-card.js', banner: { js: `/* Cat at Home ${version} - https://github.com/Serverautism/CatAtHome */` } };
const demo = { ...common, entryPoints: ['demo/demo.src.js'], format: 'iife', outfile: 'demo/demo.js' }; // classic script: works by double click
if (process.argv.includes('--watch')) for (const o of [card, demo]) await (await context(o)).watch();
else { await Promise.all([build(card), build(demo)]); console.log('dist/cat-at-home-card.js', (readFileSync('dist/cat-at-home-card.js').length / 1024).toFixed(1) + ' KB'); }
