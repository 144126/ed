<script lang="ts">
	import { Switch, SwitchThumb } from '@ui-sdk/svelte/switch';

	let {
		active = 0,
		theme = 'obsidian',
		ontheme
	}: {
		active?: number;
		theme?: 'obsidian' | 'paper';
		ontheme?: (t: 'obsidian' | 'paper') => void;
	} = $props();

	const links = [
		{ n: '01', id: 'field', label: 'field' },
		{ n: '02', id: 'type', label: 'type' },
		{ n: '03', id: 'facets', label: 'facets' },
		{ n: '04', id: 'archive', label: 'archive' },
		{ n: '05', id: 'system', label: 'system' }
	];

	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<header class="fixed inset-x-0 top-0 z-50 h-14 border-b border-line bg-bg">
	<div class="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-3 md:px-6">
		<a href="#top" class="flex min-h-11 items-center gap-3" aria-label="54, top">
			<span class="frame cut-sm block">
				<span
					class="frame-in cut-sm mark mono grid h-8 w-9 place-items-center text-[13px] font-medium"
					>54</span
				>
			</span>
			<span class="hidden items-center gap-2.5 sm:flex">
				<span class="block size-1.5 rotate-45 bg-accent" aria-hidden="true"></span>
				<span class="micro text-fg-muted">{pad(active)} / 05</span>
			</span>
		</a>

		<nav class="hidden items-center gap-1 md:flex" aria-label="plates">
			{#each links as link (link.id)}
				<a
					href="#{link.id}"
					class="group relative flex min-h-11 items-center gap-1.5 px-3 micro transition-colors {active ===
					Number(link.n)
						? 'text-fg'
						: 'text-fg-dim hover:text-fg'}"
				>
					<span>{link.n}</span>
					<span>{link.label}</span>
					<span
						class="absolute inset-x-3 bottom-2 h-px bg-accent transition-transform duration-300 {active ===
						Number(link.n)
							? 'scale-x-100'
							: 'scale-x-0 group-hover:scale-x-100'}"
					></span>
				</a>
			{/each}
		</nav>

		<label class="flex min-h-11 cursor-pointer items-center gap-3 pl-1">
			<span class="micro hidden text-fg-dim sm:inline">{theme}</span>
			<Switch
				checked={theme === 'paper'}
				onCheckedChange={(on) => ontheme?.(on ? 'paper' : 'obsidian')}
				aria-label="paper polarity"
			>
				<SwitchThumb />
			</Switch>
		</label>
	</div>
</header>
