import { tick } from 'svelte';
import { gl, N, type pose } from './gl.ts';
import * as sound from './sound.ts';

const PI = Math.PI;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (t: number) => 1 - (1 - t) ** 4;
const both = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const at = (x: number, y: number, w: number, o: Partial<pose> = {}): pose => ({
	x,
	y,
	w,
	z: 0,
	rx: 0,
	ry: 0,
	rz: 0,
	b: 0,
	...o
});
const mix = <T>(l: T[]) => {
	for (let i = l.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[l[i], l[j]] = [l[j], l[i]];
	}
	return l;
};
// a fixed wobble per card, so it looks hand laid but never jumps
const wob = Array.from({ length: N }, (_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1);

type home = '' | 'form' | 'pile' | 'slot' | 'view' | 'free';
type actor = {
	st: home;
	from: () => pose;
	off: pose;
	to: () => pose;
	t0: number;
	dur: number;
	lift: number;
	bend: number;
	ease: (t: number) => number;
	moving: boolean;
	cur: pose;
	up: boolean; // wants to be face up
	f: number; // 1 = face up
	f0: number;
	ft: number;
	fd: number;
	dir: number;
	hot: number;
	show: boolean;
};
type go = {
	delay?: number;
	dur?: number;
	lift?: number;
	bend?: number;
	ease?: (t: number) => number;
};

// "54" as two pen strokes, in digit units
const five = [
	[0.96, 0],
	[0.1, 0],
	[0.1, 0.62],
	[0.68, 0.62],
	[0.98, 0.86],
	[0.98, 1.2],
	[0.72, 1.45],
	[0.02, 1.45]
];
const four = [
	[0.74, 0],
	[0, 1],
	[1.08, 1]
];
const stem = [
	[0.74, 0.12],
	[0.74, 1.45]
];
const walk = (p: number[][], n: number, dx: number) => {
	const d = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1]));
	const L = d.reduce((a, b) => a + b);
	return Array.from({ length: n }, (_, k) => {
		let s = (L * k) / (n - 1),
			i = 0;
		while (i < d.length - 1 && s > d[i]) s -= d[i++];
		const t = clamp(s / d[i]);
		return [p[i][0] + (p[i + 1][0] - p[i][0]) * t + dx, p[i][1] + (p[i + 1][1] - p[i][1]) * t];
	});
};
const spots = [...walk(five, 28, 0), ...walk(four, 16, 1.3), ...walk(stem, 10, 1.3)];
// which card sits where in the 54: spread the suits around
const place = Array.from({ length: N }, (_, i) => (i * 23 + 7) % N);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class Table {
	live = $state(false);
	// no webgl: the page falls back to plain pictures
	flat = $state(false);
	seat = $state<('' | 'slot' | 'view')[]>(Array(N).fill(''));
	view = $state(-1);
	// the trick: -1 off, 0 shuffling, 1-3 which row, 4 face down, 5 turned over, 6 a tap was wrong
	step = $state(-1);
	busy = $state(false);
	rows = $state<{ x: number; y: number; w: number; h: number }[]>([]);
	wide = $state(true);
	pick = $state(-1);
	hot = $state(-1);

	private a: actor[] = [];
	private r: ReturnType<typeof gl> = null;
	private W = 0;
	private H = 0;
	private stage = { x: 0, y: 0, w: 0, h: 0 };
	private slot: { x: number; y: number; w: number }[] = [];
	private ptr = { x: -999, y: -999, tx: -999, ty: -999, k: 0, on: false };
	private raf = 0;
	private wave = -1e9;
	private waves = 0;
	private rm = false;
	private ready = false;
	private grid: number[][] = [];
	private left: number[] = []; // cards it could still be
	private gone = false;
	private veil = 0;
	private stop: (() => void)[] = [];

	constructor(
		private el: () => {
			canvas: HTMLCanvasElement;
			stage: HTMLElement;
			slots: HTMLElement[];
			hold: () => HTMLElement | null;
		}
	) {}

	start() {
		const { canvas, slots } = this.el();
		this.r = gl(canvas);
		if (!this.r) return void (this.flat = true);
		this.rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const none = at(0, 0, 100);
		this.a = Array.from({ length: N }, (_, i) => ({
			st: '',
			from: () => none,
			off: at(0, 0, 0),
			to: () => none,
			t0: 0,
			dur: 0,
			lift: 0,
			bend: 0,
			ease: out,
			moving: false,
			cur: none,
			up: false,
			f: 0,
			f0: 0,
			ft: 0,
			fd: 0,
			dir: i % 2 ? 1 : -1,
			hot: 0,
			show: true
		}));
		this.measure();
		this.live = true;
		const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => {
			addEventListener(k, f, { passive: true });
			this.stop.push(() => removeEventListener(k, f));
		};
		on('scroll', () => this.wake());
		on('resize', () => this.measure());
		on('pointermove', (e) => {
			if (e.pointerType === 'touch') return;
			this.ptr.tx = e.clientX;
			this.ptr.ty = e.clientY;
			if (!this.ptr.on) Object.assign(this.ptr, { x: e.clientX, y: e.clientY, on: true });
			if (this.near() || this.step > 3) this.wake();
		});
		const ro = new ResizeObserver(() => this.measure());
		ro.observe(document.body);
		const lost = (e: Event) => {
			e.preventDefault();
			this.live = false;
			this.flat = true;
			if (this.step >= 0) this.leave();
		};
		canvas.addEventListener('webglcontextlost', lost);
		this.stop.push(
			() => ro.disconnect(),
			() => cancelAnimationFrame(this.raf),
			() => clearInterval(this.waves)
		);

		// faces turn over as they arrive
		slots.forEach((s, i) => {
			const img = s.querySelector('img')!;
			this.r!.face(i, img).then(
				() => {
					loaded[i] = true;
					if (this.a[i].up) this.turn(i, true);
					this.wake();
				},
				() => {}
			);
		});
		const loaded = this.loaded;
		if (this.rm || scrollY > this.H * 0.4) {
			this.ready = true;
			this.sync(true);
			this.wake();
		} else this.intro();
		if (!this.rm)
			this.waves = setInterval(() => {
				if (document.hidden || this.step >= 0 || this.view >= 0 || !this.near()) return;
				this.wave = performance.now();
				this.wake();
			}, 7000) as unknown as number;
	}
	private loaded: boolean[] = Array(N).fill(false);

	end() {
		this.gone = true;
		this.stop.forEach((f) => f());
	}

	private near = () => scrollY < this.stage.y + this.stage.h;

	private measure() {
		if (!this.r) return;
		const { stage, slots, canvas } = this.el();
		this.W = canvas.clientWidth;
		this.H = innerHeight;
		this.r.size();
		const b = stage.getBoundingClientRect();
		this.stage = { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
		this.slot = slots.map((s) => {
			const q = s.getBoundingClientRect();
			return { x: q.left + q.width / 2, y: q.top + scrollY + q.height / 2, w: q.width };
		});
		if (this.step >= 0) this.zones();
		this.wake();
	}

	// ---- places a card can be

	private form = (i: number) => (): pose => {
		const s = this.stage,
			[u, v] = spots[place[i]];
		const cw = s.w < s.h * 1.2 ? 0.31 : 0.265;
		const X = s.w / (2.38 + cw + 0.04);
		const Y = Math.min((s.h - X * cw * 1.4) / 1.5, X * 1.55);
		const k = Math.min(X, Y * 1.02);
		const w = k * cw;
		const x = s.x + s.w / 2 + (u - 1.19) * k,
			y = s.y - scrollY + s.h / 2 + (v - 0.725) * Y;
		const p = at(x, y, w, { z: place[i] * 0.6, rz: wob[i] * 0.05 });
		if (this.ptr.k > 0.001) {
			const dx = x - this.ptr.x,
				dy = y - this.ptr.y,
				R = k * 0.55;
			const f = Math.exp(-(dx * dx + dy * dy) / (R * R)) * this.ptr.k;
			p.z += f * 90;
			p.x += (dx / R) * f * w * 0.5;
			p.y += (dy / R) * f * w * 0.5;
			p.rx = (dy / R) * f * 0.7;
			p.ry = (-dx / R) * f * 0.7;
		}
		return p;
	};
	private pile = (i: number) => (): pose => {
		const w = this.slot[0]?.w ?? 110;
		return at(this.W / 2 + wob[i] * 3, this.H + w * 0.52, w, {
			z: (N - i) * 0.3,
			rz: wob[i] * 0.03
		});
	};
	private park = (i: number) => (): pose => {
		const s = this.slot[i];
		return at(s.x, s.y - scrollY, s.w);
	};
	private hold = (i: number) => {
		let last = this.a[i].cur;
		return (): pose => {
			const q = this.el().hold()?.getBoundingClientRect();
			return q ? (last = at(q.left + q.width / 2, q.top + q.height / 2, q.width)) : last;
		};
	};

	// ---- moving

	private move(i: number, to: () => pose, o: go = {}) {
		const a = this.a[i],
			c = a.cur,
			b = a.to();
		a.from = a.to;
		a.off = {
			x: c.x - b.x,
			y: c.y - b.y,
			z: c.z - b.z,
			w: c.w - b.w,
			rx: c.rx - b.rx,
			ry: 0,
			rz: c.rz - b.rz,
			b: 0
		};
		a.to = to;
		a.t0 = performance.now() + (this.rm ? 0 : (o.delay ?? 0));
		a.dur = this.rm ? 0 : (o.dur ?? 620);
		a.lift = o.lift ?? 60;
		a.bend = o.bend ?? 0;
		a.ease = o.ease ?? out;
		a.moving = true;
		a.show = true;
		if (this.seat[i]) this.seat[i] = '';
		this.wake();
	}
	private turn(i: number, up: boolean, delay = 0, dur = 420) {
		const a = this.a[i];
		a.up = up;
		if (up && !this.loaded[i]) return;
		if ((up ? 1 : 0) === a.f && !a.fd) return;
		a.f0 = a.f;
		a.ft = performance.now() + (this.rm ? 0 : delay);
		a.fd = this.rm ? 1 : dur;
		this.wake();
	}
	private wake() {
		if (!this.raf && !this.gone && this.live) this.raf = requestAnimationFrame(this.frame);
	}

	// decide where each card belongs from the scroll position
	private first = false;
	private sync(now = false) {
		let n = 0;
		const hero = this.stage.y + this.stage.h - scrollY > this.H * 0.16;
		for (let i = 0; i < N; i++) {
			const a = this.a[i];
			if (i === this.view) continue;
			const s = this.slot[i],
				h = s.w * 1.4,
				top = s.y - h / 2 - scrollY;
			const st: home =
				top < (a.st === 'slot' ? this.H + 40 : this.H * 0.93) ? 'slot' : hero ? 'form' : 'pile';
			if (st === a.st) continue;
			const was = a.st;
			a.st = st;
			if (st === 'slot') {
				const far = now || top < -h * 1.5;
				this.move(
					i,
					this.park(i),
					far ? { dur: 0 } : { delay: n++ * 34, dur: 680, lift: 120, bend: 0.25 }
				);
				this.turn(i, true, far ? 0 : n * 34 + 60, far ? 1 : 420);
			} else if (st === 'pile') {
				this.move(
					i,
					this.pile(i),
					was === 'slot' || now ? { dur: 0 } : { delay: Math.random() * 220, dur: 720, lift: 80 }
				);
				this.turn(i, false, 0, was === 'slot' || now ? 1 : 400);
			} else {
				this.move(
					i,
					this.form(i),
					now ? { dur: 0 } : { delay: place[i] * 9, dur: 820, lift: 120, bend: 0.2 }
				);
				// the first time, let the red 54 be read before the faces turn up
				const wait = this.first ? 1500 + spots[place[i]][0] * 420 : place[i] * 9 + 120;
				this.turn(i, true, now ? 0 : wait, now ? 1 : 420);
			}
		}
	}

	private frame = (t: number) => {
		this.raf = 0;
		if (!this.r) return;
		let busy = false;
		if (this.ready && this.step < 0) this.sync();

		const p = this.ptr,
			k = p.on && this.step < 0 && this.view < 0 && !this.rm ? 1 : 0;
		p.x += (p.tx - p.x) * 0.16;
		p.y += (p.ty - p.y) * 0.16;
		p.k += (k - p.k) * 0.1;
		if (
			this.near() &&
			(Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.3 || Math.abs(k - p.k) > 0.004)
		)
			busy = true;

		const list: { i: number; p: pose; a: number; l: number }[] = [];
		const wv = (t - this.wave) / 1000;
		if (wv < 1.9) busy = true;
		if (this.step === 4 || this.step === 5) busy = !this.rm;
		const veil = this.view >= 0 ? 1 : 0;
		this.veil =
			this.rm || Math.abs(veil - this.veil) < 0.02 ? veil : this.veil + (veil - this.veil) * 0.2;
		if (this.veil !== veil) busy = true;

		for (let i = 0; i < N; i++) {
			const a = this.a[i],
				to = a.to();
			let c = to;
			if (a.moving) {
				const u = a.dur ? clamp((t - a.t0) / a.dur) : t >= a.t0 ? 1 : 0;
				if (u >= 1) {
					a.moving = false;
					const s = a.st === 'slot' ? 'slot' : a.st === 'view' ? 'view' : '';
					if (s) this.land(i, s);
				} else {
					busy = true;
					const e = a.ease(u),
						b = a.from(),
						o = a.off,
						g = 1 - e,
						s = Math.sin(PI * u);
					const l = (x: keyof pose) => (b[x] + o[x]) * g + to[x] * e;
					c = {
						x: l('x'),
						y: l('y'),
						z: l('z') + s * a.lift,
						w: l('w'),
						rx: l('rx') + s * a.bend * 0.6,
						ry: l('ry'),
						rz: l('rz'),
						b: l('b') + s * a.bend
					};
				}
			}
			a.cur = c;
			// turning over is its own thing, so a card can fly and flip at once
			if (a.fd) {
				const u = clamp((t - a.ft) / a.fd),
					want = a.up ? 1 : 0;
				a.f = a.f0 + (want - a.f0) * both(u);
				if (u >= 1) {
					a.fd = 0;
					a.f = want;
					if (!a.moving && (a.st === 'slot' || a.st === 'view')) this.land(i, a.st);
				} else busy = true;
			}
			const hot = this.hot >= 0 && !this.busy && this.grid[this.hot]?.includes(i) ? 1 : 0;
			a.hot += (hot - a.hot) * 0.22;
			if (Math.abs(hot - a.hot) > 0.01) busy = true;
			else a.hot = hot;

			if (this.seat[i] || !a.show) continue;
			const al = a.st === 'view' || a.st === 'free' ? 1 : 1 - this.veil;
			if (al <= 0) continue;
			const d = { ...c };
			if (a.f < 1) {
				d.ry += (1 - a.f) * PI * a.dir;
				d.z += Math.sin(a.f * PI) * d.w * 0.5;
			}
			if (a.hot) {
				d.z += a.hot * 34;
				d.y -= a.hot * 5;
			}
			if (a.st === 'form' && wv < 1.9) {
				const u = clamp(
					(wv - ((c.x - this.stage.x) / this.stage.w) * 0.8 - (c.y / this.H) * 0.25) / 0.75
				);
				d.ry += both(u) * PI * 2 * a.dir;
				d.z += Math.sin(u * PI) * 46;
			}
			const m = d.w * 1.1;
			if (d.x < -m || d.x > this.W + m || d.y < -m || d.y > this.H + m) continue;
			list.push({ i, p: d, a: al, l: 0 });
		}
		this.r.draw(list);
		if (busy) this.wake();
	};

	private land(i: number, s: 'slot' | 'view') {
		if (this.a[i].fd || !this.loaded[i]) return;
		this.seat[i] = s;
	}

	// ---- shuffling

	private stack = (x: () => number, y: () => number, w: () => number, j: number) => () =>
		at(x(), y(), w(), { z: j * 0.42 });

	private async riffle(ids: number[], x: () => number, y: () => number, w: () => number) {
		const n = ids.length,
			h = n >> 1;
		ids.forEach((i, j) => {
			const s = j < h ? -1 : 1;
			this.move(
				i,
				() =>
					at(x() + s * w() * 0.62, y(), w(), {
						z: (j % h) * 0.8 + 4,
						rz: s * 0.09,
						rx: -0.25,
						b: 0.1
					}),
				{ dur: 260, lift: 14 }
			);
		});
		if (this.rm) return ids;
		await sleep(250);
		sound.riffle(0.02, Math.min(30, n), 0.4);
		const next: number[] = [];
		for (let j = 0; j < h + 1; j++)
			for (const k of [j, h + j])
				if (ids[k] !== undefined && !next.includes(ids[k])) next.push(ids[k]);
		next.forEach((i, j) =>
			this.move(i, this.stack(x, y, w, j), { delay: (j / n) * 400, dur: 210, lift: 26, bend: 0.7 })
		);
		await sleep(620);
		return next;
	}

	private async intro() {
		this.a.forEach((a, j) => (a.cur = at(this.W / 2, this.H + 300 + j * 2, 150)));
		await this.shuffle(520);
	}
	private async shuffle(dur: number) {
		const s = this.stage;
		const x = () => s.x + s.w / 2,
			y = () => s.y - scrollY + s.h / 2,
			w = () => Math.min(s.w * 0.26, s.h * 0.34, 190);
		const ids = Array.from({ length: N }, (_, i) => i);
		this.ready = false;
		ids.forEach((i, j) => {
			this.a[i].st = 'free';
			this.move(i, this.stack(x, y, w, j), { delay: j * 4, dur, lift: 30 });
			this.turn(i, false, 0, 300);
		});
		await sleep(dur + 80);
		await this.riffle(ids, x, y, w);
		if (!this.gone && this.step < 0 && this.view < 0) {
			this.a.forEach((a) => (a.st = ''));
			this.first = true;
			this.sync();
			this.first = false;
		}
		this.ready = true;
		this.wake();
	}

	// ---- looking at one card

	async open(i: number, side = 0) {
		const was = this.view;
		if (!this.live) return void (this.view = i);
		if (was >= 0 && was !== i) {
			const w = this.W;
			this.a[was].st = 'free';
			const c = this.a[was].cur;
			this.move(was, () => at(side > 0 ? -c.w : w + c.w, c.y, c.w, { rz: -side * 0.3 }), {
				dur: 380,
				lift: 20
			});
			setTimeout(() => {
				if (this.view !== was) this.a[was].st = '';
			}, 400);
		}
		this.view = i;
		await tick();
		this.top(true);
		const a = this.a[i];
		a.st = 'view';
		const h = this.hold(i);
		if (side) {
			const p = h();
			a.to = () => p;
			a.cur = at(side > 0 ? this.W + p.w : -p.w, p.y, p.w, { rz: side * 0.3 });
			a.f = 0;
			a.fd = 0;
		}
		this.move(i, h, { dur: 620, lift: 90, bend: 0.2 });
		this.turn(i, true, 80, 480);
	}
	// the viewer opens in the browser's top layer, so the canvas has to follow it there
	private top(on: boolean) {
		const c = this.el().canvas;
		if (!c.showPopover) return;
		if (c.matches(':popover-open')) c.hidePopover();
		if (on) c.showPopover();
	}
	close() {
		const i = this.view;
		this.view = -1;
		if (i < 0 || !this.live) return;
		this.a[i].st = '';
		this.seat[i] = '';
		this.wake();
	}
	// the card under a point in the hero
	hit(x: number, y: number) {
		let best = -1;
		if (!this.live || !this.ready || this.step >= 0) return best;
		this.a.forEach((a, i) => {
			const c = a.cur;
			if (
				a.st === 'form' &&
				Math.abs(x - c.x) < c.w / 2 &&
				Math.abs(y - c.y) < c.w * 0.7 &&
				(best < 0 || c.z > this.a[best].cur.z)
			)
				best = i;
		});
		return best;
	}

	// ---- the trick

	private box() {
		const W = this.W,
			H = this.H,
			wide = W > H * 1.05;
		const top = wide ? Math.max(84, H * 0.15) : Math.max(150, H * 0.2),
			foot = wide ? H * 0.05 : 22;
		if (wide) {
			const g = Math.max(8, H * 0.018),
				gap = Math.max(14, H * 0.03);
			const ch = Math.min((H - top - foot - gap * 2) / 3, ((W - 80) / 7 - g) * 1.4);
			return { wide, top, cw: ch / 1.4, ch, g, gap, sx: 0 };
		}
		const g = 12,
			cw = Math.min((W - 32 - g * 2) / 3, (H - top - foot) / 1.4 / 3.4);
		const ch = cw * 1.4;
		return { wide, top, cw, ch, g, gap: 0, sx: Math.min(ch * 0.7, (H - top - foot - ch - 16) / 6) };
	}
	private cell = (r: number, c: number) => (): pose => {
		const b = this.box();
		if (b.wide)
			return at(this.W / 2 + (c - 3) * (b.cw + b.g), b.top + b.ch / 2 + r * (b.ch + b.gap), b.cw, {
				z: 1
			});
		return at(this.W / 2 + (r - 1) * (b.cw + b.g), b.top + 8 + b.ch / 2 + c * b.sx, b.cw, {
			z: 1 + c * 3
		});
	};
	private zones() {
		const b = this.box();
		this.wide = b.wide;
		this.rows = [0, 1, 2].map((r) => {
			const p = this.cell(r, 0)(),
				q = this.cell(r, 6)(),
				m = b.wide ? b.gap * 0.36 : 6;
			return {
				x: p.x - b.cw / 2 - m,
				y: p.y - b.ch / 2 - m,
				w: q.x - p.x + b.cw + m * 2,
				h: q.y - p.y + b.ch + m * 2
			};
		});
	}
	private mid = {
		x: () => this.W / 2,
		y: () => this.H * 0.55,
		w: () => Math.min(190, this.W * 0.34, this.H * 0.24)
	};
	private tok = 0;

	private async deal(ids: number[]) {
		const seq: [number, number, number][] = [];
		for (let c = 0; c < 7; c++) for (let r = 0; r < 3; r++) seq.push([this.grid[r][c], r, c]);
		seq.forEach(([i, r, c], j) => {
			this.move(i, this.cell(r, c), { delay: j * 42, dur: 460, lift: 90, bend: 0.3 });
			this.turn(i, true, j * 42 + 110, 340);
			sound.flick(this.rm ? 0 : j * 0.042);
		});
		ids
			.filter((i) => !this.grid.flat().includes(i))
			.forEach((i, j) =>
				this.move(i, () => at(this.W / 2 + wob[i] * 40, this.H + 420, this.mid.w()), {
					delay: j * 8,
					dur: 420
				})
			);
		if (!this.rm) await sleep(21 * 42 + 480);
	}

	async trick() {
		const me = ++this.tok;
		sound.wake();
		this.top(false);
		this.view = -1;
		this.pick = -1;
		this.hot = -1;
		this.step = 0;
		this.busy = true;
		this.zones();
		let ids = mix(Array.from({ length: N }, (_, i) => i));
		const { x, y, w } = this.mid;
		ids.forEach((i, j) => {
			const a = this.a[i];
			if (a.st === 'pile' || a.st === 'slot')
				a.cur = { ...a.cur, y: Math.min(a.cur.y, this.H + 200) };
			a.st = 'free';
			this.move(i, this.stack(x, y, w, j), { delay: Math.random() * 160, dur: 520, lift: 60 });
			this.turn(i, false, 0, 340);
		});
		if (!this.rm) await sleep(680);
		if (me !== this.tok) return;
		ids = await this.riffle(ids, x, y, w);
		if (me !== this.tok) return;
		const hand = ids.slice(-21);
		this.left = hand;
		this.grid = [0, 1, 2].map((r) => hand.slice(r * 7, r * 7 + 7));
		await this.deal(ids);
		if (me !== this.tok) return;
		this.step = 1;
		this.busy = false;
	}

	// r = the row they pointed at. what's left goes 21, 7, then 3 or 2, then 1
	async row(r: number) {
		if (this.busy || this.step < 1 || this.step > 3) return;
		const me = this.tok;
		sound.wake();
		this.left = this.grid[r].filter((i) => this.left.includes(i));
		this.hot = -1;
		if (!this.left.length) return void (this.step = 6);
		this.busy = true;
		const all = this.grid.flat();
		if (this.step === 3) return this.find(this.left[0], all, me);
		this.step++;
		const { x, y, w } = this.mid;
		all.forEach((i, j) => {
			this.move(i, this.stack(x, y, w, j), { delay: j * 10, dur: 380, lift: 40 });
			this.turn(i, false, j * 10, 260);
		});
		if (!this.rm) await sleep(560);
		if (me !== this.tok) return;
		await this.riffle(all, x, y, w);
		if (me !== this.tok) return;
		// share the ones still in between the rows, fill up with the rest
		const next: number[][] = [[], [], []],
			turn = mix([0, 1, 2]);
		mix([...this.left]).forEach((i, j) => next[turn[j % 3]].push(i));
		const rest = mix(all.filter((i) => !this.left.includes(i)));
		for (const n of next) {
			while (n.length < 7) n.push(rest.pop()!);
			mix(n);
		}
		this.grid = next;
		await this.deal(all);
		if (me !== this.tok) return;
		this.busy = false;
	}

	private big = () => {
		const t = performance.now() / 1000,
			W = this.W,
			H = this.H,
			k = this.rm ? 0 : 1;
		const w = Math.min(300, W * 0.6, (H - (H < 500 ? 196 : W > 700 ? 330 : 380)) / 1.4);
		const px = this.ptr.on ? clamp((this.ptr.x - W / 2) / W, -0.5, 0.5) : Math.sin(t * 0.9) * 0.18;
		const py = this.ptr.on ? clamp((this.ptr.y - H / 2) / H, -0.5, 0.5) : Math.cos(t * 0.7) * 0.18;
		return at(W / 2, H * (H < 500 ? 0.425 : 0.46), w, {
			z: 60 + Math.sin(t * 1.6) * 8 * k,
			ry: px * 0.7 * k,
			rx: py * 0.5 * k
		});
	};
	private async find(i: number, all: number[], me: number) {
		this.pick = i;
		all.forEach((j) => {
			if (j === i) return;
			const c = this.a[j].cur,
				g = Math.atan2(c.y - this.H / 2, c.x - this.W / 2) + wob[j] * 0.5,
				R = Math.hypot(this.W, this.H) * 0.8;
			this.move(
				j,
				() =>
					at(this.W / 2 + Math.cos(g) * R, this.H / 2 + Math.sin(g) * R, c.w, { rz: wob[j] * 4 }),
				{ delay: Math.random() * 260, dur: 700, lift: 160, bend: 0.4, ease: (t) => t ** 2.2 }
			);
			sound.flick(Math.random() * 0.3);
		});
		this.turn(i, false, 420, 420);
		this.move(i, this.big, { delay: 700, dur: 900, lift: 140, ease: both });
		if (!this.rm) await sleep(1500);
		if (me !== this.tok) return;
		this.step = 4;
		this.busy = false;
		this.wake();
	}
	flip() {
		if (this.step !== 4) return;
		sound.wake();
		sound.slap(0.24);
		this.turn(this.pick, true, 0, 640);
		this.step = 5;
	}
	leave() {
		this.tok++;
		this.step = -1;
		this.busy = false;
		this.hot = -1;
		this.a.forEach((a) => (a.st = ''));
		this.ready = true;
		this.wake();
	}
	// everything back to the top and shuffled
	async again() {
		sound.wake();
		scrollTo({ top: 0, behavior: this.rm ? 'auto' : 'smooth' });
		for (let k = 0; k < 40 && scrollY > 4; k++) await sleep(100);
		if (!this.rm && this.live && scrollY <= 4) await this.shuffle(520);
	}
}
