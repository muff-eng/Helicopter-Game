// Concatenates src/*.js + embeds three.js and fonts -> single self-contained index.html
import { build } from 'esbuild';
import fs from 'node:fs';
const cache = '.cache/three.js';
if (!fs.existsSync(cache)) {
  fs.mkdirSync('.cache', { recursive: true });
  await build({
    stdin: { resolveDir: process.cwd(), contents: `
export * from 'three';
export { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
export { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/addons/postprocessing/OutputPass.js';` },
    bundle: true, minify: true, format: 'iife', globalName: 'THREE', outfile: cache, legalComments: 'inline', target: 'es2020' });
}
const font = (fam, dir, w) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${dir}/files/${dir}-latin-${w}-normal.woff2`).toString('base64')}) format('woff2')}`;
const fonts = [400, 500, 600].map(w => font('Barlow', 'barlow', w)).concat([500, 600, 700].map(w => font('Barlow Condensed', 'barlow-condensed', w))).join('\n');
const js = fs.readdirSync('src').filter(f => f.endsWith('.js')).sort().map(f => `// ===== ${f} =====\n` + fs.readFileSync('src/' + f, 'utf8')).join('\n');
const put = (s, k, v) => s.split(k).join(v);
let html = fs.readFileSync('src/shell.html', 'utf8');
html = put(html, '/*FONTS*/', fonts); html = put(html, '/*CSS*/', fs.readFileSync('src/style.css', 'utf8'));
html = put(html, '/*THREE*/', put(fs.readFileSync(cache, 'utf8'), '</script', '<\\/script'));
html = put(html, '/*GAME*/', js);
fs.writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024 | 0) + ' KB,', js.split('\n').length, 'lines of game code');
