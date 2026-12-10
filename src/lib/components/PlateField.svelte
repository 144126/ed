<script lang="ts">
	import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/svelte/tabs';
	import {
		Slider,
		SliderControl,
		SliderIndicator,
		SliderThumb,
		SliderTrack
	} from '@ui-sdk/svelte/slider';
	import { Switch, SwitchThumb } from '@ui-sdk/svelte/switch';
	import PlateHeader from './PlateHeader.svelte';

	const modes = [
		{ v: 'ripple', l: 'ripple', d: 'concentric shockwaves + pointer gravity wells.' },
		{ v: 'lattice', l: 'lattice', d: 'architectural 45° interference moiré bands.' },
		{ v: 'horizon', l: 'horizon', d: 'perspective scanline topography under shear.' },
		{ v: 'vortex', l: 'vortex', d: 'angular shear spiral with crisp diamond stepping.' }
	];

	let mode = $state('ripple');
	let density = $state(28);
	let shear = $state(45);
	let twos = $state(false);
	let chroma = $state(false);
	let reduced = $state(false);
	let step = $state(0);
	const fps = $derived(twos ? 12 : 60);

	let stage: HTMLButtonElement;
	let host: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let visible = true;
	let raf = 0;
	let last_tq = -1;
	let theme_key = '';
	let impulses: { x: number; y: number; t: number }[] = [];
	const ptr = { x: -1e4, y: -1e4 };

	let colors = {
		bg: '#070708',
		fg: '#f3f1ec',
		line: 'rgba(243,241,236,0.34)',
		accent: '#ff4338',
		cyan: '#26d8ff'
	};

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

	function field(x: number, y: number, t: number) {
		const sh = (shear * Math.PI) / 180;
		const u = x * Math.cos(sh) + y * Math.sin(sh);
		const v = -x * Math.sin(sh) + y * Math.cos(sh);
		const dx = x - ptr.x;
		const dy = y - ptr.y;
		const dist = Math.hypot(dx, dy);
		const ang = Math.atan2(dy, dx);
		let val: number;

		if (mode === 'ripple') {
			val =
				Math.sin(dist * 0.055 - t * 2.4) * Math.exp(-dist / 460) +
				0.6 * Math.sin(Math.hypot(x - w * 0.5, y - h * 0.5) * 0.028 - t * 1.6);
		} else if (mode === 'lattice') {
			val =
				Math.sin(u * 0.032 + t) * Math.sin(v * 0.032 - t * 0.9) +
				0.35 * Math.sin((u + v) * 0.014 + t * 0.4);
		} else if (mode === 'horizon') {
			val = Math.sin((y / h) * 24 - t * 1.8 + Math.sin(sh) * (x / w) * 8) * (1 - 0.55 * (y / h));
		} else {
			val = Math.sin(ang * 6 + dist * 0.03 - t * 2.6) * Math.exp(-dist / 560);
		}

		val += 0.9 * Math.exp(-(dist * dist) / (2 * 170 * 170)) * Math.sin(t * 3 - dist * 0.06);

		for (const im of impulses) {
			const age = t - im.t;
			if (age < 0 || age > 2.6) continue;
			const d = Math.hypot(x - im.x, y - im.y);
			val += 1.3 * Math.sin((d - age * 420) * 0.05) * Math.exp(-age * 1.4) * Math.exp(-d / 520);
		}
		return val;
	}

	function draw(t: number) {
		const c = ctx;
		if (!c) return;
		read_colors();
		c.setTransform(dpr, 0, 0, dpr, 0, 0);
		c.fillStyle = colors.bg;
		c.fillRect(0, 0, w, h);

		const spacing = Math.max(8, 42 - density * 0.7);

		for (let y = spacing / 2; y < h; y += spacing) {
			for (let x = spacing / 2; x < w; x += spacing) {
				const val = field(x, y, t);
				const e = Math.min(1, Math.abs(val));
				const s = spacing * (0.1 + e * 0.8);

				if (chroma && e > 0.5) {
					c.globalAlpha = 0.3 * e;
					c.fillStyle = colors.accent;
					c.fillRect(x - s / 2 - 2, y - s / 2, s, s);
					c.fillStyle = colors.cyan;
					c.fillRect(x - s / 2 + 2, y - s / 2, s, s);
				}

				c.globalAlpha = 0.18 + e * 0.82;
				c.fillStyle = e > 0.85 ? colors.accent : colors.fg;
				c.beginPath();
				if (val >= 0) {
					c.moveTo(x, y - s / 2);
					c.lineTo(x + s / 2, y);
					c.lineTo(x, y + s / 2);
					c.lineTo(x - s / 2, y);
				} else {
					c.rect(x - s / 2, y - s / 2, s, s);
				}
				c.closePath();
				c.fill();
			}
		}

		c.globalAlpha = 0.4;
		c.strokeStyle = colors.line;
		c.lineWidth = 1;
		for (let o = -h; o < w; o += 120) {
			c.beginPath();
			c.moveTo(o, 0);
			c.lineTo(o + h, h);
			c.stroke();
		}
		c.globalAlpha = 1;
	}

	function frame(t: number) {
		raf = 0;
		if (!visible || reduced) return;
		if (twos) {
			const tq = Math.floor((t / 1000) * 12) / 12;
			if (tq === last_tq) {
				raf = requestAnimationFrame(frame);
				return;
			}
			last_tq = tq;
			draw(tq);
		} else {
			draw(t / 1000);
		}
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (reduced || !visible || raf) return;
		last_tq = -1;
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
		draw(step / 12);
	}

	function on_move(e: PointerEvent) {
		if (!stage) return;
		const r = stage.getBoundingClientRect();
		ptr.x = e.clientX - r.left;
		ptr.y = e.clientY - r.top;
		start();
	}

	function strike(e: MouseEvent) {
		if (!stage) return;
		const r = stage.getBoundingClientRect();
		const keyboard = e.detail === 0;
		const x = keyboard ? r.width / 2 : e.clientX - r.left;
		const y = keyboard ? h / 2 : e.clientY - r.top;
		const t = reduced ? step / 12 : performance.now() / 1000;
		impulses = [...impulses.slice(-5), { x, y, t }];
		if (reduced) {
			step += 1;
			draw(step / 12);
		} else {
			start();
		}
	}

	$effect(() => {
		// redraw when a control changes: draw reads the reactive controls
		if (ctx) {
			draw(step / 12);
			if (!reduced) start();
		}
	});

	$effect(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const apply = () => {
			reduced = motion.matches;
			if (reduced) {
				stop();
				draw(step / 12);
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

		return () => {
			stop();
			ro.disconnect();
			io.disconnect();
			motion.removeEventListener('change', apply);
		};
	});
</script>

<section id="field" class="scroll-mt-20 px-4 py-20 md:px-8 md:py-28">
	<div class="mx-auto max-w-[1440px]">
		<PlateHeader
			index="01"
			title="chromatic field"
			medium="canvas 2d // halftone & interference // interactive"
			note="move to bend the screen. click to strike an impulse. toggle twos for stepped 12 fps print cadence."
		/>

		<div class="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
			<div class="lg:col-span-8">
				<div class="frame frame-strong cut-lg h-full">
					<div class="frame-in cut-lg relative p-3 md:p-4">
						<span class="absolute top-2 left-2 z-10 font-mono text-fg-dim">+</span>
						<span class="absolute top-2 right-2 z-10 font-mono text-fg-dim">+</span>
						<span class="absolute bottom-2 left-2 z-10 font-mono text-fg-dim">+</span>
						<span class="absolute right-2 bottom-2 z-10 font-mono text-fg-dim">+</span>
						<button
							bind:this={stage}
							type="button"
							aria-label="chromatic field. press space or enter to strike an impulse at the centre."
							class="cut relative block aspect-[4/3] max-h-[620px] min-h-[340px] w-full cursor-crosshair overflow-hidden bg-bg text-left md:aspect-[16/10]"
							onpointermove={on_move}
							onclick={strike}
						>
							<div bind:this={host} class="absolute inset-0">
								<canvas bind:this={canvas} class="block h-full w-full"></canvas>
							</div>
						</button>
					</div>
				</div>
			</div>

			<div class="lg:col-span-4">
				<div class="frame cut h-full">
					<div class="frame-in cut flex h-full flex-col gap-6 p-5">
						<div>
							<p class="micro mb-3 text-fg-dim">mode</p>
							<Tabs bind:value={mode}>
								<TabsList class="tabs-grid" aria-label="field mode">
									{#each modes as m (m.v)}
										<TabsTab value={m.v}>{m.l}</TabsTab>
									{/each}
								</TabsList>
								{#each modes as m (m.v)}
									<TabsPanel value={m.v}>
										<p class="mt-3 max-w-[42ch] text-xs leading-[1.55] text-fg-muted">{m.d}</p>
									</TabsPanel>
								{/each}
							</Tabs>
						</div>

						<div class="h-px w-full bg-line"></div>

						<div>
							<div class="mb-1 flex items-baseline justify-between">
								<span class="micro text-fg-muted">density</span>
								<span class="micro text-fg-dim">{density}</span>
							</div>
							<Slider
								value={density}
								onValueChange={(v) => (density = Array.isArray(v) ? v[0] : v)}
								min={8}
								max={48}
								step={1}
								aria-label="density"
							>
								<SliderControl>
									<SliderTrack>
										<SliderIndicator />
										<SliderThumb aria-label="density" />
									</SliderTrack>
								</SliderControl>
							</Slider>
						</div>

						<div>
							<div class="mb-1 flex items-baseline justify-between">
								<span class="micro text-fg-muted">shear angle</span>
								<span class="micro text-fg-dim">{shear}°</span>
							</div>
							<Slider
								value={shear}
								onValueChange={(v) => (shear = Array.isArray(v) ? v[0] : v)}
								min={0}
								max={90}
								step={1}
								aria-label="shear angle"
							>
								<SliderControl>
									<SliderTrack>
										<SliderIndicator />
										<SliderThumb aria-label="shear angle" />
									</SliderTrack>
								</SliderControl>
							</Slider>
						</div>

						<div class="h-px w-full bg-line"></div>

						<label class="flex min-h-11 items-center justify-between gap-4">
							<span class="micro text-fg-muted">twos 12 fps</span>
							<Switch bind:checked={twos} aria-label="twos 12 fps">
								<SwitchThumb />
							</Switch>
						</label>

						<label class="flex min-h-11 items-center justify-between gap-4">
							<span class="micro text-fg-muted">chroma split</span>
							<Switch bind:checked={chroma} aria-label="chroma split">
								<SwitchThumb />
							</Switch>
						</label>

						<div
							class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4"
						>
							<span class="micro text-fg-dim">density {density}</span>
							<span class="micro text-fg-dim">shear {shear}°</span>
							<span class="micro text-fg-dim">fps {fps}</span>
							{#if reduced}
								<button
									type="button"
									class="cut cut-sm min-h-11 border border-line-strong px-3 micro text-fg-muted transition-colors hover:border-accent hover:text-accent"
									onclick={() => (step += 1)}>step frame</button
								>
							{/if}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
