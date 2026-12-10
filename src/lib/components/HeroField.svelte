<script lang="ts">
	type Telemetry = { angle: number; velocity: number; depth: number };
	let { ontelemetry }: { ontelemetry?: (t: Telemetry) => void } = $props();

	let host: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let visible = true;
	let reduced = false;
	let raf = 0;
	let last = 0;
	let time = 0;
	let chroma = 0;
	let presence = 0;
	let theme_key = '';
	let report_at = 0;

	let colors = {
		bg: '#070708',
		fg: '#f3f1ec',
		line: 'rgba(243,241,236,0.34)',
		accent: '#ff4338',
		cyan: '#26d8ff'
	};

	const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, tx: -1e4, ty: -1e4, inside: false, speed: 0 };

	function read_colors() {
		const key = document.documentElement.dataset.theme || 'obsidian';
		if (key === theme_key) return;
		theme_key = key;
		const cs = getComputedStyle(document.documentElement);
		const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
		colors = {
			bg: get('--bg', '#070708'),
			fg: get('--fg', '#f3f1ec'),
			line: get('--line-strong', 'rgba(243,241,236,0.34)'),
			accent: get('--accent', '#ff4338'),
			cyan: get('--chroma-cyan', '#26d8ff')
		};
	}

	// one point on the 45 degree family x - y = o, warped by the pointer
	function point(o: number, t: number, warp: number): [number, number] {
		let x = o + t;
		let y = t;
		const dx = x - ptr.x;
		const dy = y - ptr.y;
		const d2 = dx * dx + dy * dy;
		const sigma = 110;
		if (warp > 0.1 && d2 < sigma * sigma * 9) {
			const d = Math.sqrt(d2);
			const fall = Math.exp(-d2 / (2 * sigma * sigma));
			const push = warp * fall * Math.sin(d * 0.045 - time * 2.2);
			x += -push * 0.7071;
			y += push * 0.7071;
		}
		return [x, y];
	}

	function draw() {
		const c = ctx;
		if (!c) return;
		read_colors();
		c.setTransform(dpr, 0, 0, dpr, 0, 0);
		c.fillStyle = colors.bg;
		c.fillRect(0, 0, w, h);

		// registration grid: diamonds and miter crosses
		c.save();
		c.strokeStyle = colors.line;
		c.lineWidth = 1;
		const step = 148;
		for (let gy = step * 0.5; gy < h; gy += step) {
			for (let gx = step * 0.5; gx < w; gx += step) {
				c.beginPath();
				c.moveTo(gx, gy - 9);
				c.lineTo(gx + 9, gy);
				c.lineTo(gx, gy + 9);
				c.lineTo(gx - 9, gy);
				c.closePath();
				c.stroke();
				c.beginPath();
				c.moveTo(gx - 3, gy);
				c.lineTo(gx + 3, gy);
				c.moveTo(gx, gy - 3);
				c.lineTo(gx, gy + 3);
				c.stroke();
			}
		}
		c.restore();

		const gap = 18;
		const warp = (16 + Math.min(46, ptr.speed * 0.55)) * presence;
		const wave = warp > 0.1;
		const t0 = -h;
		const t1 = w + h;

		let i = 0;
		for (let o = -h; o < w + gap; o += gap, i++) {
			c.beginPath();
			if (!wave) {
				c.moveTo(o + t0, t0);
				c.lineTo(o + t1, t1);
			} else {
				let first = true;
				for (let t = t0; t <= t1; t += 12) {
					const [x, y] = point(o, t, warp);
					if (first) {
						c.moveTo(x, y);
						first = false;
					} else {
						c.lineTo(x, y);
					}
				}
			}
			c.globalAlpha = i % 4 === 0 ? 0.9 : 0.5;
			c.strokeStyle = colors.line;
			c.lineWidth = 1;
			c.stroke();
		}
		c.globalAlpha = 1;

		// chromatic registration echo along the wave crest
		if (chroma > 0.02) {
			const cx = ptr.x;
			const cy = ptr.y;
			const r = 90;
			for (const [col, off] of [
				[colors.cyan, 1.5],
				[colors.accent, -1.5]
			] as const) {
				c.beginPath();
				c.moveTo(cx - r + off, cy - r);
				c.lineTo(cx + r + off, cy + r);
				c.globalAlpha = 0.45 * chroma;
				c.strokeStyle = col;
				c.lineWidth = 1;
				c.stroke();
			}
			c.globalAlpha = 1;
		}

		const now = performance.now();
		if (ontelemetry && now - report_at > 100) {
			report_at = now;
			const speed = ptr.speed;
			const angle = speed > 0.8 ? ((Math.atan2(ptr.vy, ptr.vx) * 180) / Math.PI + 360) % 360 : 45;
			const cx = w / 2;
			const cy = h / 2;
			const depth = ptr.inside
				? Math.max(0, 1 - Math.hypot(ptr.x - cx, ptr.y - cy) / Math.hypot(cx, cy)) * 100
				: 0;
			ontelemetry({ angle, velocity: speed, depth });
		}
	}

	function frame(t: number) {
		raf = 0;
		if (!visible || reduced) return;
		if (!last) last = t;
		const dt = Math.min(1 / 30, Math.max(0.001, (t - last) / 1000));
		last = t;
		time += dt;

		const k = 150;
		const damp = 17;
		const ax = (ptr.tx - ptr.x) * k - ptr.vx * damp;
		const ay = (ptr.ty - ptr.y) * k - ptr.vy * damp;
		ptr.vx += ax * dt;
		ptr.vy += ay * dt;
		ptr.x += ptr.vx * dt;
		ptr.y += ptr.vy * dt;
		ptr.speed = Math.hypot(ptr.vx, ptr.vy);
		presence += ((ptr.inside ? 1 : 0) - presence) * Math.min(1, dt * 8);

		if (ptr.speed > 90) chroma = Math.min(1, chroma + 0.06);
		else chroma *= 0.94;

		draw();

		const settled = !ptr.inside && presence < 0.005 && ptr.speed < 0.15 && Math.abs(chroma) < 0.01;
		if (settled) {
			presence = 0;
			chroma = 0;
			last = 0;
			return;
		}
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (reduced || !visible || raf) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	}

	function stop() {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
	}

	function resize() {
		if (!host || !canvas) return;
		const r = host.getBoundingClientRect();
		dpr = Math.min(2, window.devicePixelRatio || 1);
		w = Math.max(1, r.width);
		h = Math.max(1, r.height);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		canvas.style.width = `${w}px`;
		canvas.style.height = `${h}px`;
		ctx = canvas.getContext('2d');
		if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		theme_key = '';
		draw();
	}

	function on_move(e: PointerEvent) {
		if (!host) return;
		const r = host.getBoundingClientRect();
		ptr.tx = e.clientX - r.left;
		ptr.ty = e.clientY - r.top;
		ptr.inside = ptr.tx >= 0 && ptr.ty >= 0 && ptr.tx <= r.width && ptr.ty <= r.height;
		if (!ptr.x || Math.abs(ptr.x) > 1e3) {
			ptr.x = ptr.tx;
			ptr.y = ptr.ty;
		}
		start();
	}

	function on_leave() {
		ptr.inside = false;
		start();
	}

	$effect(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const apply = () => {
			reduced = motion.matches;
			if (reduced) {
				stop();
				draw();
			} else {
				start();
			}
		};
		apply();
		motion.addEventListener('change', apply);

		const ro = new ResizeObserver(resize);
		ro.observe(host);
		resize();

		const io = new IntersectionObserver(
			([entry]) => {
				visible = entry.isIntersecting;
				if (visible) start();
				else stop();
			},
			{ rootMargin: '10% 0px' }
		);
		io.observe(host);

		window.addEventListener('pointermove', on_move, { passive: true });
		window.addEventListener('pointerleave', on_leave);

		return () => {
			stop();
			ro.disconnect();
			io.disconnect();
			motion.removeEventListener('change', apply);
			window.removeEventListener('pointermove', on_move);
			window.removeEventListener('pointerleave', on_leave);
		};
	});
</script>

<div bind:this={host} class="absolute inset-0 overflow-hidden" aria-hidden="true">
	<canvas bind:this={canvas} class="block h-full w-full"></canvas>
</div>
