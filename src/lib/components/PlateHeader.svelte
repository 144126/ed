<script lang="ts">
	let {
		index,
		title,
		medium,
		note
	}: { index: string; title: string; medium: string; note: string } = $props();
</script>

<header class="grid gap-6 border-b border-line pb-6 md:grid-cols-12 md:items-end md:gap-8">
	<div class="flex items-baseline gap-4 md:col-span-2">
		<span
			class="mono num text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.8] font-light tracking-[-0.06em]"
			>{index}</span
		>
		<span class="micro text-fg-dim">plate</span>
	</div>
	<div class="md:col-span-5">
		<h2 class="display text-[clamp(1.75rem,3.4vw,3rem)]">{title}</h2>
	</div>
	<div class="md:col-span-5 md:text-right">
		<p class="micro text-fg-dim">{medium}</p>
		<p class="mt-3 max-w-[52ch] text-sm leading-[1.55] text-fg-muted md:ml-auto">{note}</p>
	</div>
</header>
