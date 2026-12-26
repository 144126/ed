<script lang="ts">
	import { marks } from '#lib/marks';
	let { s, class: c = '' }: { s: keyof typeof marks; class?: string } = $props();
</script>

<svg viewBox="0 0 100 100" class={c} aria-hidden="true"
	><path d={marks[s]} fill="currentColor" /></svg
>
