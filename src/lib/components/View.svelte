<script lang="ts">
	import { Button } from '@ui-sdk/svelte/button';
	import {
		Dialog,
		DialogBackdrop,
		DialogClose,
		DialogContent,
		DialogDescription,
		DialogTitle
	} from '@ui-sdk/svelte/dialog';
	import { say, type card, type piece } from '#lib/deck';

	let {
		it,
		seated,
		hold = $bindable(null),
		onclose,
		onstep
	}: {
		it: piece | card | null;
		seated: boolean;
		hold?: HTMLElement | null;
		onclose: () => void;
		onstep: (n: number) => void;
	} = $props();

	const isCard = $derived(!!it && 's' in it);
	let n = $state(0);
	let run = $state(false);
	let x0 = 0;
	const media = $derived(!!it && !!(it.v || it.g || it.p));
	const inside = $derived(it?.p?.startsWith('/'));

	$effect(() => {
		void it;
		n = 0;
		run = false;
	});
</script>

<Dialog bind:open={() => it !== null, (o) => !o && onclose()}>
	<DialogBackdrop />
	<DialogContent
		class={media ? 'has-media' : ''}
		onkeydown={(e) => {
			if (e.target instanceof HTMLVideoElement) return;
			if (e.key === 'ArrowLeft') onstep(-1);
			if (e.key === 'ArrowRight') onstep(1);
		}}
		ontouchstart={(e) => (x0 = e.touches[0].clientX)}
		ontouchend={(e) => {
			const d = e.changedTouches[0].clientX - x0;
			if (Math.abs(d) > 70 && !(e.target as Element).closest('video,.strip'))
				onstep(d < 0 ? 1 : -1);
		}}
	>
		{#if it}
			{#key it.i}
				{#if media}
					<div class="screen">
						{#if it.v}
							<!-- svelte-ignore a11y_media_has_caption -->
							<video src="/v/{it.v}.mp4" poster="/v/{it.v}.webp" controls playsinline loop autoplay
							></video>
						{:else if run && it.p}
							<iframe src={it.p} title={it.n} allow="autoplay; microphone; camera; fullscreen"
							></iframe>
						{:else if it.g}
							<img src={it.g[n]} alt="{it.n}, picture {n + 1}" />
						{:else}
							<img src="/c/{it.i}.webp" alt="" class="blur" />
						{/if}
						{#if it.p && !run}
							<Button class="btn go" onclick={() => (run = true)}
								>{inside ? 'play it' : 'use it right here'}</Button
							>
						{:else if it.u && isCard && 'hc'.includes((it as card).s)}
							<a class="btn go" href={it.u} target="_blank" rel="noopener">open it ↗</a>
						{/if}
					</div>
				{/if}
				<div class="side">
					<div class="top">
						{#if isCard}
							<div class="hold" bind:this={hold}>
								<img
									src="/c/{it.i}.webp"
									alt=""
									width="500"
									height="700"
									style:opacity={seated ? 1 : 0}
								/>
							</div>
						{/if}
						<div>
							{#if isCard}<p class="dim">{say(it as card)}</p>{/if}
							<DialogTitle>{it.n}</DialogTitle>
							<p class="cap">{it.c}</p>
						</div>
					</div>
					<DialogDescription>{it.d}</DialogDescription>
					{#if it.g && it.g.length > 1 && !run}
						<div class="strip">
							{#each it.g as g, k (g)}
								<button aria-label="picture {k + 1}" aria-pressed={k === n} onclick={() => (n = k)}
									><img src={g} alt="" loading="lazy" /></button
								>
							{/each}
						</div>
					{/if}
					{#if it.u || (it.p && !inside)}
						<a class="link" href={it.u ?? it.p} target="_blank" rel="noopener"
							>{it.l ?? (it.u ?? it.p)!.replace('https://', '')} ↗</a
						>
					{/if}
				</div>
			{/key}
			<div class="nav">
				<Button class="btn sq" aria-label="previous" onclick={() => onstep(-1)}>←</Button>
				<Button class="btn sq" aria-label="next" onclick={() => onstep(1)}>→</Button>
				<DialogClose class="btn">put it back</DialogClose>
			</div>
		{/if}
	</DialogContent>
</Dialog>
