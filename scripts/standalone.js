import { readFile, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { build } from 'esbuild';

const output = process.argv[2];
if (!output) throw new Error('Provide the destination HTML file.');

const dist = new URL('../dist/', import.meta.url);
const read = (file, encoding) => readFile(new URL(file, dist), encoding);
const types = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };

async function inlineAsset(file) {
  const blob = await read(file);
  return `data:${types[extname(file)]};base64,${blob.toString('base64')}`;
}

const [template, stylesheet, logo, heart, pug, bundled] = await Promise.all([
  read('index.html', 'utf8'),
  read('style.css', 'utf8'),
  inlineAsset('assets/icon.svg'),
  inlineAsset('assets/heart.webp'),
  inlineAsset('assets/pug-face.webp'),
  build({ entryPoints: [new URL('app.js', dist).pathname], bundle: true, minify: true, format: 'iife', charset: 'utf8', write: false }),
]);

const cssAssets = [...new Set([...stylesheet.matchAll(/url\('(\.\/assets\/[^']+)'\)/g)].map(match => match[1]))];
const inlinedAssets = new Map(await Promise.all(cssAssets.map(async asset => [asset, await inlineAsset(asset)])));
const css = stylesheet.replace(/url\('(\.\/assets\/[^']+)'\)/g, (_, asset) => `url('${inlinedAssets.get(asset)}')`);
const js = bundled.outputFiles[0].text
  .replace('./assets/heart.webp', () => heart)
  .replace('./assets/pug-face.webp', () => pug)
  .replace(/<\/script/gi, '<\\/script');

const html = template
  .replace('./assets/icon.svg', () => logo)
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>\n${css}\n</style>`)
  .replace('  <script type="module" src="./app.js"></script>\n', '')
  .replace('</body>', () => `<script>\n${js}\n</script>\n</body>`);
await writeFile(resolve(output), html);
console.log(resolve(output));
