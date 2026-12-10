<script lang="ts">
	import PlateHeader from './PlateHeader.svelte';

	const N = 24;
	const pad = (n: number) => String(n).padStart(2, '0');

	let grid: HTMLDivElement;
	let els: HTMLButtonElement[] = [];
	let centers: { x: number; y: number }[] = [];
	let cols = 6;
	let limit = N;
	let focus_i = $state(0);
	let active = $state(-1);
	let t_peak = $state('0.000');
	let t_radius = $state(0);
	let t_active = $state('--');
	let reduced = false;

	const x = new Float32Array(N);
	const v = new Float32Array(N);
	const pointer = { x: -1e4, y: -1e4, inside: false };
	const origin = { x: 0, y: 0 };
	let raf = 0;
	let last = 0;
	let last_report = 0;

	function paint(i: number) {
		const el = els[i];
		if (!el) return;
		const d = x[i];
		el.style.transform = `translate3d(${(-d * 0.6).toFixed(2)}px, ${(-d).toFixed(2)}px, 0) rotate(${(d * 0.35).toFixed(2)}deg)`;
		el.style.setProperty('--e', d.toFixed(3));
	}

	function measure() {
		if (!grid) return;
		const r = grid.getBoundingClientRect();
		centers = els.map((el) => {
			const b = el.getBoundingClientRect();
			return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
		});
		const mobile = window.matchMedia('(max-width: 767px)').matches;
		cols = mobile ? 4 : 6;
		limit = mobile ? 16 : N;
		if (focus_i >= limit) focus_i = 0;
	}

	function frame(t: number) {
		raf = 0;
		if (!last) last = t;
		const dt = Math.min(1 / 30, Math.max(0.001, (t - last) / 1000));
		last = t;
		const steps = Math.ceil(dt / (1 / 240));
		const sdt = dt / steps;
		let peak = 0;

		for (let s = 0; s < steps; s++) {
			for (let i = 0; i < N; i++) {
				let target = 0;
				if (pointer.inside && centers[i]) {
					const d = Math.hypot(centers[i].x - pointer.x, centers[i].y - pointer.y);
					target = Math.max(0, 1 - d / 220) * 11;
				}
				const a = (target - x[i]) * 280 - v[i] * 22;
				v[i] += a * sdt;
				x[i] += v[i] * sdt;
			}
		}

		for (let i = 0; i < N; i++) {
			paint(i);
			peak = Math.max(peak, Math.abs(x[i]));
		}

		const now = performance.now();
		if (now - last_report > 100) {
			last_report = now;
			t_peak = peak.toFixed(3);
			let far = 0;
			for (let i = 0; i < N; i++) {
				if (Math.abs(x[i]) > 0.5)
					far = Math.max(far, Math.hypot(centers[i].x - origin.x, centers[i].y - origin.y));
			}
			t_radius = Math.round(far);
		}

		if (peak < 0.001) {
			for (let i = 0; i < N; i++) {
				x[i] = 0;
				v[i] = 0;
				paint(i);
			}
			t_peak = '0.000';
			last = 0;
			return;
		}
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (reduced || raf) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	}

	function impulse(i: number, power = 1) {
		if (!centers.length) measure();
		origin.x = centers[i]?.x ?? 0;
		origin.y = centers[i]?.y ?? 0;
		active = i;
		t_active = pad(i + 1);
		for (let j = 0; j < N; j++) {
			const d = Math.hypot(centers[j].x - origin.x, centers[j].y - origin.y);
			v[j] += 14 * power * Math.exp(-d / 150) * (j === i ? 1.5 : 1);
		}
		if (reduced) {
			for (let j = 0; j < N; j++) {
				const d = Math.hypot(centers[j].x - origin.x, centers[j].y - origin.y);
				x[j] = 8 * power * Math.exp(-d / 150) * (j === i ? 1.5 : 1);
				paint(j);
			}
			t_peak = '8.000';
		} else {
			start();
		}
	}

	function on_move(e: PointerEvent) {
		if (!grid) return;
		const r = grid.getBoundingClientRect();
		pointer.x = e.clientX - r.left;
		pointer.y = e.clientY - r.top;
		pointer.inside = true;
		if (!reduced) start();
	}

	function on_leave() {
		pointer.inside = false;
		if (!reduced) start();
	}

	function on_key(e: KeyboardEvent) {
		const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
		if (!keys.includes(e.key)) return;
		e.preventDefault();
		let next = focus_i;
		if (e.key === 'ArrowRight') next = Math.min(limit - 1, focus_i + 1);
		if (e.key === 'ArrowLeft') next = Math.max(0, focus_i - 1);
		if (e.key === 'ArrowDown') next = Math.min(limit - 1, focus_i + cols);
		if (e.key === 'ArrowUp') next = Math.max(0, focus_i - cols);
		focus_i = next;
		els[next]?.focus();
	}

	$effect(() => {
		els = Array.from(grid.querySelectorAll<HTMLButtonElement>('button.facet'));
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(grid);
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const apply = () => (reduced = motion.matches);
		apply();
		motion.addEventListener('change', apply);
		return () => {
			ro.disconnect();
			motion.removeEventListener('change', apply);
			if (raf) cancelAnimationFrame(raf);
		};
	});
</script>

<section id="facets" class="scroll-mt-20 px-4 py-20 md:px-8 md:py-28">
	<div class="mx-auto max-w-[1440px]">
		<PlateHeader
			index="03"
			title="chamfer physics"
			medium="spring lattice // 45° bevels // zero curves"
			note="glide across the monolith grid or strike any facet to send a damped wave through the lattice."
		/>

		<div class="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
			<div class="lg:col-span-8">
				<div class="frame cut-lg">
					<div class="frame-in cut-lg p-3 md:p-4">
						<div
							bind:this={grid}
							class="hatch-fine cut relative grid grid-cols-4 gap-2 bg-surface-2 p-2 md:grid-cols-6 md:gap-3 md:p-4"
							role="grid"
							tabindex="-1"
							aria-label="chamfer matrix"
							onpointermove={on_move}
							onpointerleave={on_leave}
							onkeydown={on_key}
						>
							{#each [...Array(N).keys()] as i (i)}
								<button
									type="button"
									class="facet cut cut-sm relative z-10 flex min-h-[72px] items-end justify-between border border-line bg-surface p-2 text-left md:p-3"
									class:hidden={i >= 16}
									data-active={active === i ? '' : undefined}
									tabindex={i === focus_i ? 0 : -1}
									aria-label="facet {pad(i + 1)}"
									onfocus={() => (focus_i = i)}
									onclick={() => impulse(i)}
								>
									<span class="micro text-fg-dim">{pad(i + 1)}</span>
									<span class="micro facet-sign text-fg-dim">+</span>
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<div class="lg:col-span-4">
				<div class="frame cut h-full">
					<div class="frame-in cut flex h-full flex-col gap-5 p-5">
						<p class="micro text-fg-dim">telemetry</p>
						<dl class="grid grid-cols-2 gap-x-4 gap-y-3 font-mono text-xs">
							<dt class="text-fg-dim">active facet</dt>
							<dd class="text-right text-fg">{t_active}</dd>
							<dt class="text-fg-dim">peak energy</dt>
							<dd class="text-right text-fg">{t_peak}</dd>
							<dt class="text-fg-dim">cut</dt>
							<dd class="text-right text-fg">45.0 deg</dd>
							<dt class="text-fg-dim">radius</dt>
							<dd class="text-right text-fg">{t_radius} px</dd>
						</dl>
						<div class="h-px w-full bg-line"></div>
						<button
							type="button"
							class="cut cut-sm min-h-11 border border-line-strong px-4 micro text-fg-muted transition-colors hover:border-accent hover:text-accent"
							onclick={() => impulse(Math.floor(limit / 2), 1.8)}>strike wave</button
						>
						<p class="mt-auto max-w-[34ch] text-xs leading-[1.55] text-fg-muted">
							arrow keys move the focus. enter or space strikes the focused facet.
						</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.facet {
		--e: 0;
		will-change: transform;
	}
	.facet::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--accent);
		opacity: calc(var(--e) * 0.28);
		pointer-events: none;
	}
	.facet[data-active] {
		border-color: var(--accent);
	}
	.facet-sign {
		opacity: calc(0.3 + var(--e));
	}
	@media (min-width: 768px) {
		.facet.hidden {
			display: flex !important;
		}
	}
	@media (max-width: 767px) {
		.facet:nth-child(n + 17) {
			display: none;
		}
	}
</style>
