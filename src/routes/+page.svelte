<script lang="ts">
	import { onMount } from 'svelte';
	import { Button } from '@ui-sdk/svelte/button';
	import { Toggle } from '@ui-sdk/svelte/toggle';
	import Mark from '#lib/components/Mark.svelte';
	import Trick from '#lib/components/Trick.svelte';
	import View from '#lib/components/View.svelte';
	import { deck, spare, suits, type piece } from '#lib/deck';
	import { mute } from '#lib/sound';
	import { Table } from '#lib/table.svelte';
	import { total, wall } from '#lib/wall';

	let canvas: HTMLCanvasElement, stage: HTMLElement, all: HTMLElement;
	let hold = $state<HTMLElement | null>(null);
	let quiet = $state(false);
	let extra = $state(-1);
	let word = $state<[string, string] | null>(null);
	let over = $state(-1);

	const t = new Table(() => ({
		canvas,
		stage,
		slots: [...all.querySelectorAll<HTMLElement>('.slot')],
		hold: () => hold
	}));
	const it = $derived<piece | null>(t.view >= 0 ? deck[t.view] : extra >= 0 ? spare[extra] : null);

	onMount(() => {
		t.start();
		if (import.meta.env.DEV) Object.assign(window, { __t: t });
		return () => t.end();
	});

	const step = (n: number) => {
		if (extra >= 0) extra = (extra + n + spare.length) % spare.length;
		else t.open((t.view + n + deck.length) % deck.length, n);
	};
	const close = () => {
		extra = -1;
		t.close();
	};
	const leave = (deck: boolean) => {
		t.leave();
		if (deck) requestAnimationFrame(() => document.getElementById('deck')?.scrollIntoView());
	};
	// a card leans towards the pointer
	const lean = (e: PointerEvent & { currentTarget: HTMLElement }) => {
		if (e.pointerType === 'touch') return;
		const q = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--rx', `${((e.clientY - q.top) / q.height - 0.5) * -16}deg`);
		e.currentTarget.style.setProperty('--ry', `${((e.clientX - q.left) / q.width - 0.5) * 20}deg`);
	};
</script>

<div class="page" class:live={t.live} class:locked={t.step >= 0} inert={t.step >= 0}>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<header
		class="hero"
		class:point={over >= 0}
		onpointerleave={() => (over = -1)}
		onpointermove={(e) => (over = e.pointerType === 'touch' ? -1 : t.hit(e.clientX, e.clientY))}
		onclick={(e) => {
			if ((e.target as Element).closest('a,button')) return;
			const i = t.hit(e.clientX, e.clientY);
			if (i >= 0) t.open(i);
		}}
	>
		<div class="stage" bind:this={stage}>
			{#if t.flat}<img src="/og.jpg" alt="" />{/if}{#if over >= 0}<span class="tag"
					>{deck[over].n}</span
				>{/if}
		</div>
		<div class="intro">
			<h1>this is a full deck of cards. every one is something i made.</h1>
			<div>
				<p>
					i’m ed. these are games, films, tiny ais, logos, comics, and a few things that are hard to
					explain.
				</p>
				<div class="btns">
					{#if !t.flat}<Button class="btn hot" onclick={() => t.trick()}
							>let me read your mind</Button
						>{/if}
					<a class="btn" href="#deck">just show me the cards</a>
				</div>
			</div>
		</div>
	</header>

	<main id="deck" bind:this={all}>
		{#each suits as g (g.s)}
			{@const cards = deck.map((c, i) => ({ c, i })).filter((x) => x.c.s === g.s)}
			<section class="suit {g.s}" aria-labelledby="s-{g.s}">
				<h2 id="s-{g.s}"><Mark s={g.s} /><span>{g.t}</span></h2>
				{#each cards as { c, i } (c.i)}
					<button class="one" onclick={() => t.open(i)} onpointermove={lean}>
						<span class="slot"
							><img
								src="/c/{c.i}.webp"
								alt=""
								width="500"
								height="700"
								decoding="async"
								style:opacity={t.live && t.seat[i] !== 'slot' ? 0 : 1}
							/></span
						>
						<b>{c.n}</b>
						<span class="cap">{c.c}</span>
					</button>
				{/each}
			</section>
		{/each}
	</main>

	<section class="spare" aria-labelledby="spare">
		<h2 id="spare">a deck only holds 54, so these had to sit out.</h2>
		<div>
			{#each spare as s, i (s.i)}
				<button onclick={() => (extra = i)}>
					<span
						><img
							src={s.v ? `/v/${s.v}.webp` : s.g![0]}
							alt=""
							loading="lazy"
							decoding="async"
						/></span
					>
					<b>{s.n}</b>
					<span class="cap">{s.c}</span>
				</button>
			{/each}
		</div>
	</section>

	<section class="wall" aria-labelledby="wall">
		<h2 id="wall">and {total} other things i started, finished, or broke since 2020.</h2>
		<p class="what" aria-live="polite">
			{#if word}<b>{word[0]}</b> {word[1]}{:else}point at a name, or tap one.{/if}
		</p>
		{#each wall as y (y.y)}
			<div class="year">
				<h3>{y.y}</h3>
				<p>
					{#each y.l as l (l[0])}
						<button
							class:on={word === l}
							onpointerenter={(e) => e.pointerType !== 'touch' && (word = l)}
							onfocus={() => (word = l)}
							onclick={() => (word = l)}>{l[0]}<span class="sr">, {l[1]}.</span></button
						>
					{/each}
				</p>
			</div>
		{/each}
	</section>

	<footer>
		<p>that’s the whole deck.</p>
		<div class="btns">
			<Button class="btn hot" onclick={() => t.again()}>shuffle it again</Button>
			<a class="btn" href="https://github.com/144126">the code</a>
			<a class="btn" href="https://ed.red9.me">the boring version</a>
		</div>
	</footer>
</div>

{#if t.step >= 0}<div class="felt"></div>{/if}
<canvas bind:this={canvas} popover="manual" aria-hidden="true"></canvas>
{#if t.step >= 0}<Trick {t} onquit={leave} onopen={(i) => (t.leave(), t.open(i))} />{/if}
<View
	{it}
	seated={!t.live || (t.view >= 0 && t.seat[t.view] === 'view')}
	bind:hold
	onclose={close}
	onstep={step}
/>

{#if t.step >= 0}
	<Toggle
		class="btn sq sound"
		aria-label="sound"
		pressed={!quiet}
		onPressedChange={(p: boolean) => ((quiet = !p), mute(!p))}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"
			><path d="M3 9v6h4l5 5V4L7 9Z" fill="currentColor" />{#if quiet}<path
					d="m16 9 6 6m0-6-6 6"
				/>{:else}<path d="m16 8 3 4-3 4m3-11 4 7-4 7" />{/if}</svg
		>
	</Toggle>
{/if}
