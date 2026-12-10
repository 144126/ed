<script lang="ts">
	import {
		Dialog,
		DialogBackdrop,
		DialogClose,
		DialogContent,
		DialogDescription,
		DialogTitle
	} from '@ui-sdk/svelte/dialog';
	import type { piece as Piece } from '#lib/design';

	let {
		piece,
		index,
		total,
		onclose,
		onprev,
		onnext
	}: {
		piece: Piece | null;
		index: number;
		total: number;
		onclose: () => void;
		onprev: () => void;
		onnext: () => void;
	} = $props();

	const pad = (n: number) => String(n).padStart(2, '0');

	let img = $state(0);
	const dims = $derived(piece ? (piece.i[img] ?? piece.i[0]) : [0, 0]);

	$effect(() => {
		if (piece) img = 0;
	});
</script>

<Dialog
	open={piece !== null}
	onOpenChange={(open) => {
		if (!open) onclose();
	}}
>
	<DialogBackdrop />
	<DialogContent
		onkeydown={(e) => {
			if (e.key === 'ArrowLeft') {
				e.preventDefault();
				onprev();
			}
			if (e.key === 'ArrowRight') {
				e.preventDefault();
				onnext();
			}
		}}
	>
		{#if piece}
			<div class="flex flex-col">
				<div
					class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 md:px-6"
				>
					<span class="micro text-fg-dim">{pad(index)} / {pad(total)}</span>
					<DialogTitle class="text-sm font-medium tracking-[-0.01em] text-fg">{piece.t}</DialogTitle
					>
					<span class="micro text-fg-dim">{piece.c}</span>
					<span class="micro ml-auto text-fg-dim">{dims[0]} × {dims[1]} px</span>
					<DialogClose
						class="cut cut-sm ml-auto flex min-h-11 min-w-11 items-center justify-center gap-2 border border-line px-3 micro text-fg-muted transition-colors hover:border-accent hover:text-accent"
						aria-label="close"
					>
						esc
						<svg
							width="10"
							height="10"
							viewBox="0 0 10 10"
							aria-hidden="true"
							fill="none"
							stroke="currentColor"
							stroke-width="1"
						>
							<path d="M0 0 10 10 M10 0 0 10" stroke-linecap="butt" stroke-linejoin="miter" />
						</svg>
					</DialogClose>
				</div>

				<div class="flex items-center justify-center bg-surface-2 p-3 md:p-6">
					<div class="frame cut max-h-full max-w-full">
						<div class="frame-in cut flex max-h-full items-center justify-center bg-bg p-2 md:p-4">
							<img
								src="/work/{piece.s}-{img}.webp"
								alt="{piece.t}, plate {img + 1}"
								class="max-h-[68vh] max-w-full object-contain"
							/>
						</div>
					</div>
				</div>

				<div class="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3 md:px-6">
					<DialogDescription
						class="min-w-0 basis-full text-sm leading-[1.55] text-fg-muted md:max-w-[62ch] md:flex-1"
						>{piece.d}</DialogDescription
					>
					<div class="flex w-full flex-wrap items-center gap-2 md:w-auto">
						{#if piece.i.length > 1}
							{#each piece.i as plate, n (n)}
								<button
									type="button"
									class="cut cut-sm min-h-11 min-w-11 border px-2 micro transition-colors {img === n
										? 'border-accent bg-accent text-accent-ink'
										: 'border-line text-fg-muted hover:border-line-strong hover:text-fg'}"
									aria-label="plate {n + 1}"
									title="{plate[0]} × {plate[1]} px"
									aria-pressed={img === n}
									onclick={() => (img = n)}>{pad(n + 1)}</button
								>
							{/each}
						{/if}
						<button
							type="button"
							class="cut cut-sm grid min-h-11 min-w-11 place-items-center border border-line text-fg-muted transition-colors hover:border-accent hover:text-accent"
							aria-label="previous piece"
							onclick={onprev}>←</button
						>
						<button
							type="button"
							class="cut cut-sm grid min-h-11 min-w-11 place-items-center border border-line text-fg-muted transition-colors hover:border-accent hover:text-accent"
							aria-label="next piece"
							onclick={onnext}>→</button
						>
					</div>
				</div>
			</div>
		{/if}
	</DialogContent>
</Dialog>
