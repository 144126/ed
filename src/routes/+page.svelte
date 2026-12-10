<script lang="ts">
	import Rail from '#lib/components/Rail.svelte';
	import SectionBand from '#lib/components/SectionBand.svelte';
	import HeroField from '#lib/components/HeroField.svelte';
	import PlateField from '#lib/components/PlateField.svelte';
	import PlateType from '#lib/components/PlateType.svelte';
	import PlateFacets from '#lib/components/PlateFacets.svelte';
	import PlateArchive from '#lib/components/PlateArchive.svelte';
	import PlateSystem from '#lib/components/PlateSystem.svelte';
	import WatClock from '#lib/components/WatClock.svelte';

	type Theme = 'obsidian' | 'paper';

	let theme = $state<Theme>('obsidian');
	let active = $state(0);
	let telemetry = $state({ angle: 45, velocity: 0, depth: 0 });

	function set_theme(t: Theme) {
		theme = t;
		if (t === 'paper') document.documentElement.dataset.theme = 'paper';
		else delete document.documentElement.dataset.theme;
		try {
			localStorage.setItem('54_theme', t);
		} catch {
			/* storage can be blocked, the polarity still applies */
		}
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute('content', t === 'paper' ? '#f2efe9' : '#070708');
	}

	$effect(() => {
		if (document.documentElement.dataset.theme === 'paper') theme = 'paper';
	});

	$effect(() => {
		const ids = ['top', 'field', 'type', 'facets', 'archive', 'system'];
		const els = ids
			.map((id) => document.getElementById(id))
			.filter((el): el is HTMLElement => el !== null);
		let raf = 0;
		const read = () => {
			raf = 0;
			const line = window.scrollY + 120;
			let best = 0;
			els.forEach((el, i) => {
				if (el.getBoundingClientRect().top + window.scrollY <= line) best = i;
			});
			active = best;
		};
		const on_scroll = () => {
			if (!raf) raf = requestAnimationFrame(read);
		};
		read();
		window.addEventListener('scroll', on_scroll, { passive: true });
		window.addEventListener('resize', on_scroll);
		return () => {
			if (raf) cancelAnimationFrame(raf);
			window.removeEventListener('scroll', on_scroll);
			window.removeEventListener('resize', on_scroll);
		};
	});
</script>

<Rail {active} {theme} ontheme={set_theme} />

<main>
	<section id="top" class="relative min-h-[100svh] overflow-hidden pt-14">
		<HeroField ontelemetry={(t) => (telemetry = t)} />
		<div class="scrim pointer-events-none absolute inset-0" aria-hidden="true"></div>

		<div
			class="relative z-10 mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1440px] flex-col justify-between px-4 py-5 md:px-8 md:py-7"
		>
			<div class="micro flex items-start justify-between gap-4 text-fg-muted">
				<p>54.red9.me // visual monograph</p>
				<WatClock />
			</div>

			<div class="grid gap-8 py-10 lg:grid-cols-12 lg:items-end">
				<div class="lg:col-span-7">
					<div class="relative inline-block">
						<span
							class="mono block text-[clamp(5.5rem,16vw,13.5rem)] leading-[0.85] font-extrabold tracking-[-0.06em] text-fg"
							aria-hidden="true">54</span
						>
						<span
							class="absolute top-2 -right-5 block h-[72%] w-[3px] rotate-45 bg-accent md:-right-9"
							aria-hidden="true"
						></span>
					</div>
					<h1
						class="mt-6 text-[clamp(1.75rem,4.2vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]"
					>
						<span class="block">form without ornament.</span>
						<span class="block">motion with weight.</span>
					</h1>
				</div>
				<div class="lg:col-span-5 lg:justify-self-end">
					<p class="max-w-[44ch] text-sm leading-[1.55] text-fg-muted md:text-base">
						five interactive studies in geometry, typography, physics, and archival print.
					</p>
				</div>
			</div>

			<div class="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-4">
				<div class="micro flex flex-wrap gap-x-5 gap-y-1 text-fg-dim">
					<span>angle {telemetry.angle.toFixed(1).padStart(5, '0')} deg</span>
					<span>velocity {String(Math.round(telemetry.velocity)).padStart(3, '0')} px/s</span>
					<span>depth {String(Math.round(telemetry.depth)).padStart(2, '0')}%</span>
				</div>
				<a
					href="#field"
					class="cut cut-sm ml-auto inline-flex min-h-11 items-center gap-3 border border-line-strong bg-surface px-4 micro text-fg transition-[transform,border-color,color] duration-200 hover:border-accent hover:text-accent active:scale-[0.97]"
				>
					enter plate 01 <span aria-hidden="true">↓</span>
				</a>
			</div>
		</div>
	</section>

	<SectionBand />
	<PlateField />
	<SectionBand />
	<PlateType />
	<SectionBand />
	<PlateFacets />
	<SectionBand />
	<PlateArchive />
	<SectionBand />
	<PlateSystem {theme} />
</main>

<style>
	.scrim {
		background:
			linear-gradient(
				90deg,
				var(--bg) 0%,
				color-mix(in srgb, var(--bg) 80%, transparent) 36%,
				transparent 68%
			),
			linear-gradient(
				180deg,
				color-mix(in srgb, var(--bg) 65%, transparent) 0%,
				transparent 22%,
				transparent 74%,
				color-mix(in srgb, var(--bg) 80%, transparent) 100%
			);
	}
</style>
