// makes card faces: node scripts/face.mjs <folder of {id}.png pictures> [id ...]
// picture = 456x656 or bigger in that shape. rank and suit come from src/lib/deck.ts
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { deck } from '../src/lib/deck.ts';
import { marks } from '../src/lib/marks.ts';

const [dir, ...only] = process.argv.slice(2);
const font = readFileSync(
	'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'
).toString('base64');
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 500, height: 700 } });
for (const c of deck) {
	const f = `${dir}/${c.i}.png`;
	if ((only.length && !only.includes(c.i)) || !existsSync(f)) continue;
	const red = c.s === 'h' || c.s === 'd' || c.i === 'slick';
	const joker = c.s === 'j';
	const pip = `<svg viewBox="0 0 100 100" width="${joker ? 58 : 50}"><path d="${marks[c.s]}" fill="currentColor"/></svg>`;
	const index = joker
		? pip
		: `<b class="${c.r === '10' ? 'ten' : ''}">${c.r.toUpperCase()}</b>${pip}`;
	await p.setContent(`<style>
@font-face{font-family:g;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:500px;height:700px;background:#fff;position:relative;font-family:g;color:${red ? '#e8281c' : '#0b0b0c'}}
.a{position:absolute;inset:20px;background:url(data:image/png;base64,${readFileSync(f).toString('base64')}) center/cover;clip-path:polygon(92px ${joker ? 72 : 122}px,92px 0,100% 0,100% calc(100% - ${joker ? 92 : 142}px),calc(100% - 20px) calc(100% - ${joker ? 72 : 122}px),calc(100% - 92px) calc(100% - ${joker ? 72 : 122}px),calc(100% - 92px) 100%,0 100%,0 ${joker ? 92 : 142}px,20px ${joker ? 72 : 122}px)}
.i{position:absolute;left:16px;top:18px;width:88px;display:grid;justify-items:center;gap:7px}
.i:last-child{left:auto;top:auto;right:16px;bottom:18px;rotate:180deg}
b{font-size:82px;line-height:58px;height:60px;font-weight:800;letter-spacing:-.05em}.ten{font-size:70px;letter-spacing:-.09em;margin-left:-6px}
</style><div class="a"></div><div class="i">${index}</div><div class="i">${index}</div>`);
	await p.evaluate(() => document.fonts.ready);
	await p.screenshot({ path: `${dir}/_${c.i}.face.png` });
	execFileSync('magick', [`${dir}/_${c.i}.face.png`, '-quality', '80', `static/c/${c.i}.webp`]);
}
await b.close();
