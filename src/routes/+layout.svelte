<script lang="ts">
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>54 — aesthetics showcase</title>
	<meta
		name="description"
		content="54.red9.me — five interactive studies in angled geometry, optical typography, spring physics, and archival print."
	/>
	<meta property="og:title" content="54 — aesthetics showcase" />
	<meta
		property="og:description"
		content="five interactive studies in angled geometry, optical typography, spring physics, and archival print."
	/>
	<meta property="og:image" content="https://54.red9.me/og.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="a chamfered plate and two marks by 54" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://54.red9.me" />
</svelte:head>

{@render children()}
