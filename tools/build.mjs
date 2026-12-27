// npm run build → index.html, studio-*.js, licenses.txt. 그림과 소리는 모두 코드다
import { build } from 'esbuild'; import { gzipSync } from 'zlib'; import { readFileSync as rd, writeFileSync, readdirSync } from 'fs';
const SITE = 'https://arthong1.github.io/new-year-pouch/';
// 몇 해 지난 휴대폰에 없는 함수
const OLD = `(function(){function a(n){n=Math.trunc(n)||0;return this[n<0?this.length+n:n]}[Array,String].concat(Object.getPrototypeOf(Int8Array)).forEach(function(C){if(!C.prototype.at)Object.defineProperty(C.prototype,'at',{value:a,writable:true,configurable:true})});if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{value:function(f,t){return this.split(f).join(typeof t==='function'?t(f):t)},writable:true,configurable:true});if(!Promise.allSettled)Promise.allSettled=function(l){return Promise.all(l.map(function(p){return Promise.resolve(p).then(function(v){return{status:'fulfilled',value:v}},function(e){return{status:'rejected',reason:e}})}))};if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){this.textContent='';this.append.apply(this,arguments)}})();`;
const singer = (await build({ entryPoints: ['src/singer.js'], bundle: true, minify: true, format: 'iife', target: 'es2019', write: false })).outputFiles[0].text; // 노래를 만드는 갈래. 글로 담아 한 파일에 넣는다
// Non-blocking enhancement. The inline reader, composer and copy fallback work without this file.
const model = await build({entryPoints:['src/stage.js'],globalName:'PouchStudio',format:'iife',target:'es2019',bundle:true,minify:true,metafile:true,legalComments:'none',write:false});
const stageFile = 'studio-'+model.outputFiles[0].hash.replace(/[^a-z0-9]/gi,'')+'.js';
writeFileSync(stageFile,model.outputFiles[0].contents);
const { outputFiles, metafile } = await build({ define: { STUDIO: JSON.stringify(stageFile), SINGER: JSON.stringify(singer) }, entryPoints: ['src/standalone.js'], bundle: true, minify: true, format: 'iife', target: 'es2019', banner: { js: OLD }, write: false, metafile: true, legalComments: 'none' });
// Retain the original published fonts/ files for previously cached HTML.
const html = rd('src/index.html', 'utf8').replaceAll('inset:0', 'top:0;right:0;bottom:0;left:0').replaceAll('{{URL}}', SITE).replace('/*FONTS*/', `@font-face{font-family:'Gowun Batang';font-weight:400 700;src:url(greeting.woff2) format('woff2');font-display:swap}`).replace('<!--SCRIPT-->', () => `<script>${outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`); writeFileSync('index.html', html); writeFileSync('.nojekyll', '');
const used = [...new Set([...Object.keys({...metafile.inputs,...model.metafile.inputs}).map(f => f.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean), '@fontsource/gowun-batang', '@fontsource/cormorant-garamond'])].sort();
writeFileSync('licenses.txt', used.map(n => { const d = `node_modules/${n}/`, p = JSON.parse(rd(d + 'package.json', 'utf8')); return `${n} ${p.version} (${p.license})\n\n${rd(d + readdirSync(d).find(x => /^licen[sc]e/i.test(x)), 'utf8').trim()}\n`; }).join('\n' + '='.repeat(72) + '\n\n'));
console.log('index.html', (html.length / 1e6).toFixed(2) + 'MB · 전송', (gzipSync(html).length / 1e6).toFixed(2) + 'MB');

console.log(stageFile, 'gzip bytes', gzipSync(model.outputFiles[0].contents).length, 'critical', gzipSync(html).length + rd('greeting.woff2').length);
