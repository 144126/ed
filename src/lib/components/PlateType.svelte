<script lang="ts">
	import {
		Slider,
		SliderControl,
		SliderIndicator,
		SliderThumb,
		SliderTrack
	} from '@ui-sdk/svelte/slider';
	import { Switch, SwitchThumb } from '@ui-sdk/svelte/switch';
	import PlateHeader from './PlateHeader.svelte';

	const presets = ['monolith', 'precision', 'restraint', 'velocity', 'silence'];

	let word = $state('monolith');
	let weight = $state(700);
	let tracking = $state(-4);
	let slice = $state(0);
	let blueprint = $state(true);

	const track = $derived((tracking / 100).toFixed(2));

	function reset() {
		word = 'monolith';
		weight = 700;
		tracking = -4;
		slice = 0;
		blueprint = true;
	}
</script>

<section id="type" class="scroll-mt-20 px-4 py-20 md:px-8 md:py-28">
	<div class="mx-auto max-w-[1440px]">
		<PlateHeader
			index="02"
			title="type as architecture"
			medium="variable grotesk // optical anatomy // live specimen"
			note="scrub weight, tracking, and shear. toggle blueprint lines to inspect the metric scaffold."
		/>

		<div class="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
			<div class="lg:col-span-8">
				<div class="frame cut-lg h-full">
					<div class="frame-in cut-lg p-3 md:p-4">
						<div
							class="specimen cut relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-surface-2 p-4 md:min-h-[420px] md:p-6"
							style="--wght: {weight}; --track: {tracking / 100}em; --slice: {slice}px"
						>
							<div class="flex items-center justify-between gap-4">
								<span class="micro text-fg-dim">specimen // live</span>
								<span class="micro text-fg-dim">{word.length} / 16</span>
							</div>

							<div class="relative mx-auto w-full max-w-[54rem] py-8">
								<div
									class="word-wrap relative mx-auto inline-block max-w-full"
									class:blueprint-space={blueprint}
								>
									{#if blueprint}
										<div class="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
											<div class="guide" style="top: 14%"></div>
											<div class="guide" style="top: 38%"></div>
											<div class="guide guide-accent" style="top: 78%"></div>
											<div class="guide" style="top: 92%"></div>
											<div class="guide-axis"></div>
											{#each [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as tick (tick)}
												<span class="tick" style="left: {tick}%"></span>
											{/each}
											<span class="micro absolute top-[8%] left-2 text-fg-dim">cap</span>
											<span class="micro absolute top-[32%] left-2 text-fg-dim">x-height</span>
											<span class="micro absolute top-[72%] left-2 text-accent">baseline 0.00</span>
											<span class="micro absolute top-[86%] left-2 text-fg-dim">descender</span>
											<span class="micro absolute right-2 bottom-[2%] text-fg-dim">axis 45°</span>
										</div>
									{/if}

									<div class="word-cut relative">
										<span class="word word-top">{word}</span>
										<span class="word word-bottom">{word}</span>
										{#if slice > 0}
											<svg
												class="pointer-events-none absolute inset-0 z-20 h-full w-full"
												aria-hidden="true"
											>
												<line
													x1="100%"
													y1="0"
													x2="0"
													y2="100%"
													stroke="var(--accent)"
													stroke-width="1"
												/>
											</svg>
										{/if}
									</div>
								</div>
							</div>

							<div class="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
								<label class="flex min-h-11 flex-1 items-center gap-3">
									<span class="micro shrink-0 text-fg-dim">type</span>
									<input
										class="cut cut-sm min-h-11 w-full min-w-0 border border-line-strong bg-bg px-3 font-mono text-sm text-fg lowercase outline-none placeholder:text-fg-dim focus:border-accent"
										value={word}
										maxlength={16}
										spellcheck="false"
										autocomplete="off"
										aria-label="specimen word"
										placeholder="any word"
										oninput={(e) => {
											word = e.currentTarget.value.toLowerCase().slice(0, 16);
										}}
									/>
								</label>
								<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
									<span class="micro text-fg-dim">wght {weight}</span>
									<span class="micro text-fg-dim">track {track}em</span>
									<span class="micro text-fg-dim">slice {slice}px</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="lg:col-span-4">
				<div class="frame cut h-full">
					<div class="frame-in cut flex h-full flex-col gap-6 p-5">
						<div>
							<p class="micro mb-3 text-fg-dim">presets</p>
							<div class="flex flex-wrap gap-2">
								{#each presets as preset (preset)}
									<button
										type="button"
										class="slant min-h-11 border px-5 font-mono text-xs tracking-[0.08em] transition-colors {word ===
										preset
											? 'border-accent bg-accent text-accent-ink'
											: 'border-line text-fg-muted hover:border-line-strong hover:text-fg'}"
										onclick={() => (word = preset)}>{preset}</button
									>
								{/each}
							</div>
						</div>

						<div class="h-px w-full bg-line"></div>

						<div>
							<div class="mb-1 flex items-baseline justify-between">
								<span class="micro text-fg-muted">weight</span>
								<span class="micro text-fg-dim">{weight}</span>
							</div>
							<Slider
								value={weight}
								onValueChange={(v) => (weight = Array.isArray(v) ? v[0] : v)}
								min={100}
								max={900}
								step={1}
								aria-label="weight"
							>
								<SliderControl>
									<SliderTrack>
										<SliderIndicator />
										<SliderThumb aria-label="weight" />
									</SliderTrack>
								</SliderControl>
							</Slider>
						</div>

						<div>
							<div class="mb-1 flex items-baseline justify-between">
								<span class="micro text-fg-muted">tracking</span>
								<span class="micro text-fg-dim">{track}em</span>
							</div>
							<Slider
								value={tracking}
								onValueChange={(v) => (tracking = Array.isArray(v) ? v[0] : v)}
								min={-8}
								max={14}
								step={1}
								aria-label="tracking"
							>
								<SliderControl>
									<SliderTrack>
										<SliderIndicator />
										<SliderThumb aria-label="tracking" />
									</SliderTrack>
								</SliderControl>
							</Slider>
						</div>

						<div>
							<div class="mb-1 flex items-baseline justify-between">
								<span class="micro text-fg-muted">slice</span>
								<span class="micro text-fg-dim">{slice}px</span>
							</div>
							<Slider
								value={slice}
								onValueChange={(v) => (slice = Array.isArray(v) ? v[0] : v)}
								min={0}
								max={24}
								step={1}
								aria-label="slice offset"
							>
								<SliderControl>
									<SliderTrack>
										<SliderIndicator />
										<SliderThumb aria-label="slice offset" />
									</SliderTrack>
								</SliderControl>
							</Slider>
						</div>

						<div class="h-px w-full bg-line"></div>

						<label class="flex min-h-11 items-center justify-between gap-4">
							<span class="micro text-fg-muted">blueprint</span>
							<Switch bind:checked={blueprint} aria-label="blueprint">
								<SwitchThumb />
							</Switch>
						</label>

						<button
							type="button"
							class="cut cut-sm mt-auto min-h-11 border border-line-strong px-4 micro text-fg-muted transition-colors hover:border-accent hover:text-accent"
							onclick={reset}>reset</button
						>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.blueprint-space {
		padding-left: clamp(4.5rem, 6vw, 5.5rem);
	}
	.word-cut {
		font-family: var(--font-sans);
		font-size: clamp(3rem, 11vw, 8.5rem);
		font-weight: var(--wght);
		letter-spacing: var(--track);
		line-height: 0.9;
		white-space: nowrap;
	}
	.word {
		display: block;
	}
	.word-top {
		clip-path: polygon(0 0, 100% 0, 0 100%);
		translate: calc(var(--slice) * -0.5) calc(var(--slice) * -0.5);
	}
	.word-bottom {
		position: absolute;
		inset: 0;
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
		translate: calc(var(--slice) * 0.5) calc(var(--slice) * 0.5);
	}
	.guide {
		position: absolute;
		inset-inline: 0;
		height: 1px;
		background: var(--line-strong);
	}
	.guide-accent {
		background: var(--accent);
	}
	.guide-axis {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to bottom left,
			transparent calc(50% - 0.5px),
			var(--line) calc(50% - 0.5px),
			var(--line) calc(50% + 0.5px),
			transparent calc(50% + 0.5px)
		);
	}
	.tick {
		position: absolute;
		top: 0;
		width: 1px;
		height: 6px;
		background: var(--line-strong);
	}
</style>
