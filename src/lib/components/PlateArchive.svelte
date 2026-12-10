<script lang="ts">
	import { goto } from '$app/navigation';
	import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/svelte/tabs';
	import { kinds, work } from '#lib/design';
	import PlateDialog from './PlateDialog.svelte';
	import PlateHeader from './PlateHeader.svelte';

	const pad = (n: number) => String(n).padStart(2, '0');

	let filter = $state('all');
	let at = $state<number | null>(null);

	const tabs = $derived([
		{ k: 'all', l: 'all', n: work.length },
		...kinds.map((k) => ({ k: k.k, l: k.l, n: work.filter((w) => w.k === k.k).length }))
	]);
	const shown = $derived(filter === 'all' ? work : work.filter((w) => w.k === filter));

	const kind_label = (k: string) => kinds.find((x) => x.k === k)?.l ?? k;
	const lead = (pc: (typeof work)[number]) => pc.i[(pc.o ?? [0])[0]];

	function prev() {
		if (at === null) return;
		at = (at - 1 + shown.length) % shown.length;
	}
	function next() {
		if (at === null) return;
		at = (at + 1) % shown.length;
	}

	$effect(() => {
		const slug = new URLSearchParams(location.search).get('w');
		if (!slug) return;
		const pc = work.find((w) => w.s === slug);
		if (pc) {
			filter = 'all';
			at = work.indexOf(pc);
		}
	});

	$effect(() => {
		const pc = at === null ? null : shown[at];
		const url = new URL(location.href);
		if (pc) url.searchParams.set('w', pc.s);
		else url.searchParams.delete('w');
		goto(url, { replace: true, reset: false });
	});
</script>

<section id="archive" class="scroll-mt-20 px-4 py-20 md:px-8 md:py-28">
	<div class="mx-auto max-w-[1440px]">
		<PlateHeader
			index="04"
			title="selected works"
			medium="{work.length} archival plates // identity, marks, print"
			note="fourteen visual studies from the archive. select any plate for full-frame inspection."
		/>

		<div class="mt-8">
			{#snippet gallery()}
				<div class="grid grid-cols-1 gap-6 pt-8 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-8">
					{#each shown as pc, i (pc.s)}
						<button
							type="button"
							class="group block text-left"
							onclick={() => (at = i)}
							aria-label="inspect {pc.t}"
						>
							<span class="frame cut-br block">
								<span
									class="frame-in cut-br block aspect-[4/3] overflow-hidden bg-surface p-2 md:p-3"
								>
									<img
										src="/work/{pc.s}-t.webp"
										alt={pc.t}
										width={lead(pc)[0]}
										height={lead(pc)[1]}
										loading="eager"
										class="h-full w-full object-contain transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]"
									/>
								</span>
							</span>
							<span class="mt-3 flex items-baseline gap-3 border-t border-line pt-2">
								<span class="micro text-fg-dim">{pad(work.indexOf(pc) + 1)}</span>
								<span class="min-w-0 flex-1 truncate text-sm text-fg">{pc.t}</span>
								<span class="micro shrink-0 text-fg-dim">{kind_label(pc.k)}</span>
							</span>
							<span class="block h-0.5 w-0 bg-accent transition-all duration-300 group-hover:w-full"
							></span>
						</button>
					{/each}
				</div>
			{/snippet}

			<Tabs bind:value={filter}>
				<TabsList aria-label="archive filter">
					{#each tabs as tab (tab.k)}
						<TabsTab value={tab.k}
							>{tab.l} <span class="ml-2 text-[10px] opacity-70">{pad(tab.n)}</span></TabsTab
						>
					{/each}
				</TabsList>

				{#each tabs as tab (tab.k)}
					<TabsPanel value={tab.k}>
						{#if filter === tab.k}
							{@render gallery()}
						{/if}
					</TabsPanel>
				{/each}
			</Tabs>
		</div>
	</div>
</section>

<PlateDialog
	piece={at === null ? null : shown[at]}
	index={at === null ? 0 : at + 1}
	total={shown.length}
	onclose={() => (at = null)}
	onprev={prev}
	onnext={next}
/>
