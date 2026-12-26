<script lang="ts">
	import { Button } from '@ui-sdk/svelte/button';
	import { deck, say } from '#lib/deck';
	import type { Table } from '#lib/table.svelte';

	let {
		t,
		onopen,
		onquit
	}: { t: Table; onopen: (i: number) => void; onquit: (deck: boolean) => void } = $props();

	const word = $derived(t.wide ? 'row' : 'column');
	const c = $derived(t.pick >= 0 ? deck[t.pick] : null);
	let more = $state<'' | 'how' | 'no'>('');
	$effect(() => {
		if (t.step < 5) more = '';
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') onquit(false);
		if (['1', '2', '3'].includes(e.key)) t.row(+e.key - 1);
	}}
/>

<div class="trick" class:end={t.step > 3}>
	<div class="say" aria-live="polite">
		{#if t.step === 0}
			<p>one second.</p>
			<small>i’m only shuffling.</small>
		{:else if t.step === 1}
			<p>pick a card in your head.</p>
			<small>got one? don’t tell me which. just tap the {word} it’s in.</small>
		{:else if t.step === 2}
			<p>{t.busy ? 'okay. let me move things around.' : `find it again. which ${word}?`}</p>
			<small>{t.busy ? 'keep your card in your head.' : 'same card as before.'}</small>
		{:else if t.step === 3}
			<p>{t.busy ? 'nearly there.' : `last time. which ${word}?`}</p>
			<small>{t.busy ? 'don’t change your mind now.' : 'then i’ll tell you your card.'}</small>
		{:else if t.step === 4}
			<p>say your card out loud.</p>
			<small>go on, nobody’s listening.</small>
		{:else if t.step === 5 && c}
			<p>{say(c)}.</p>
			<small>{c.n}: {c.c}</small>
		{:else if t.step === 6}
			<p>that can’t be right.</p>
			<small>one of the taps landed on the wrong {word}. it happens. go again?</small>
			<Button class="btn hot" onclick={() => t.trick()}>deal me in</Button>
		{/if}
	</div>

	{#if t.step >= 1 && t.step <= 3 && !t.busy}
		{#each t.rows as r, k (k)}
			<button
				class="row"
				style="left:{r.x}px;top:{r.y}px;width:{r.w}px;height:{r.h}px"
				aria-label="{word} {k + 1}"
				onpointerenter={(e) => e.pointerType !== 'touch' && (t.hot = k)}
				onpointerleave={() => (t.hot = -1)}
				onfocus={() => (t.hot = k)}
				onclick={() => t.row(k)}
			></button>
		{/each}
	{/if}

	{#if t.step === 4}
		<button class="card" aria-label="turn the card over" onclick={() => t.flip()}></button>
		<div class="foot"><Button class="btn hot" onclick={() => t.flip()}>turn it over</Button></div>
	{:else if t.step === 5 && c}
		<div class="foot">
			{#if more === 'how'}
				<p>
					you told me. every time you pointed at a {word}, the other two were out: 21 cards, then 7,
					then 3 at most, then yours. there’s no ai in it and nothing was tracked. it’s just
					counting.
				</p>
			{:else if more === 'no'}
				<p>
					then one of the taps landed on the wrong {word}, or you changed your mind. i won’t say
					which. try me again.
				</p>
			{/if}
			<div class="btns">
				<Button class="btn hot" onclick={() => onopen(t.pick)}>open it</Button>
				<Button class="btn" onclick={() => t.trick()}>do it again</Button>
				<Button class="btn" onclick={() => onquit(true)}>see all 54</Button>
			</div>
			<div class="quiet">
				<button onclick={() => (more = 'how')}>how did you do that?</button>
				<button onclick={() => (more = 'no')}>that’s not my card</button>
			</div>
		</div>
	{/if}

	<Button class="btn x" onclick={() => onquit(false)}>leave</Button>
</div>
