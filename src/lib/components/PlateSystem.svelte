<script lang="ts">
	import { contrast, grade } from '#lib/color';
	import PlateHeader from './PlateHeader.svelte';
	import WatClock from './WatClock.svelte';

	let { theme = 'obsidian' }: { theme?: 'obsidian' | 'paper' } = $props();

	const fallback = {
		obsidian: { bg: '#070708', surface: '#101012', fg: '#f3f1ec', accent: '#ff4338' },
		paper: { bg: '#f2efe9', surface: '#e8e4dc', fg: '#0a0a0b', accent: '#c81e14' }
	};

	let tokens = $state<{ n: string; v: string; ref: string }[]>([]);
	let copied = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		const cs = getComputedStyle(document.documentElement);
		const get = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
		const f = fallback[theme];
		const bg = get('--bg', f.bg);
		const surface = get('--surface', f.surface);
		const fg = get('--fg', f.fg);
		const accent = get('--accent', f.accent);
		tokens = [
			{ n: 'ground', v: bg, ref: fg },
			{ n: 'surface', v: surface, ref: fg },
			{ n: 'ink', v: fg, ref: bg },
			{ n: 'red9', v: accent, ref: bg }
		];
	});

	async function copy(v: string) {
		try {
			await navigator.clipboard.writeText(v);
		} catch {
			/* clipboard may be blocked, the feedback still confirms the intent */
		}
		copied = v;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = null), 1400);
	}
</script>

<section id="system" class="scroll-mt-20 px-4 pt-20 md:px-8 md:pt-28">
	<div class="mx-auto max-w-[1440px]">
		<PlateHeader
			index="05"
			title="colour & silence"
			medium="token system // contrast verified // colophon"
			note="four polarity tokens, their measured contrast, and a quiet close."
		/>

		<div class="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
			{#each tokens as t (t.n)}
				{@const ratio = contrast(t.v, t.ref)}
				<button
					type="button"
					class="frame cut block min-h-11 text-left"
					onclick={() => copy(t.v)}
					aria-label="copy {t.v}"
				>
					<span class="frame-in cut flex h-full flex-col">
						<span class="block h-20 w-full md:h-28" style="background: {t.v}"></span>
						<span
							class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line p-3"
						>
							<span class="micro text-fg-dim">{t.n}</span>
							<span class="mono text-xs text-fg">{t.v}</span>
							<span class="micro w-full text-fg-dim"
								>{copied === t.v ? 'copied' : `${ratio.toFixed(1)}:1 ${grade(ratio)}`}</span
							>
						</span>
					</span>
				</button>
			{/each}
		</div>

		<div class="flex flex-col items-center py-24 text-center md:py-36">
			<p class="display max-w-[18ch] text-[clamp(2rem,6vw,5rem)]">
				less, until nothing else can leave.
			</p>
			<span class="mt-10 block h-px w-36 -rotate-45 bg-accent" aria-hidden="true"></span>
		</div>

		<footer class="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 pb-8">
			<span class="mono text-xs text-fg">54.red9.me</span>
			<span class="flex items-center gap-2">
				<span class="micro text-fg-dim">lagos / abuja</span>
				<WatClock class="text-xs text-fg-muted" />
			</span>
			<span class="micro text-fg-dim">zero radius · 45° chamfer · ui-sdk</span>
			<span class="ml-auto flex items-center gap-5">
				<a
					href="mailto:1440fl@gmail.com"
					class="micro text-fg-muted transition-colors hover:text-fg hover:underline">mail</a
				>
				<a
					href="https://github.com/144126"
					target="_blank"
					rel="noopener noreferrer"
					class="micro text-fg-muted transition-colors hover:text-fg hover:underline">github</a
				>
			</span>
		</footer>
	</div>
</section>
