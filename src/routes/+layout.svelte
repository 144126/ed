<script lang="ts">
	import '@fontsource-variable/geist';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>54, a deck of everything i’ve made</title>
	<meta
		name="description"
		content="a full deck of cards where every card is something ed made. pick one in your head and it’ll find it."
	/>
	<meta property="og:title" content="54, a deck of everything i’ve made" />
	<meta property="og:description" content="pick a card in your head. don’t tell me which one." />
	<meta property="og:image" content="https://54.red9.me/og.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="the number 54, made out of 54 playing cards" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://54.red9.me" />
</svelte:head>

{@render children()}
