<script lang="ts">
	let { seconds = true, class: klass = '' }: { seconds?: boolean; class?: string } = $props();

	let now = $state('');

	function tick() {
		now = new Date().toLocaleTimeString('en-GB', {
			timeZone: 'Africa/Lagos',
			hour12: false,
			hour: '2-digit',
			minute: '2-digit',
			...(seconds ? { second: '2-digit' } : {})
		});
	}

	$effect(() => {
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	});
</script>

<span class="mono num {klass}">{now || '--:--:--'} wat</span>
