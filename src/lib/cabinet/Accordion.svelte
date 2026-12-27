<script lang="ts">
	import { ACCORDIONS, type Box } from './accordion-geometry';
	import { binding, flattenLabel, LOOSE, type Folder } from './model';

	let {
		folder,
		picked,
		onopen,
		onback
	}: {
		folder: Folder;
		/** Given while selecting: which pockets are ticked. */
		picked?: (name: string) => boolean;
		/** A pocket was chosen: a subfolder's name, or null for the loose files. */
		onopen: (name: string | null) => void;
		onback: () => void;
	} = $props();

	const PER_FILE = 12;
	let page = $state(0);
	let lifted = $state<number | null>(null);

	const pockets = $derived<(string | null)[]>(
		folder.files ? [...folder.folders, null] : folder.folders
	);
	const pages = $derived(Math.ceil(pockets.length / PER_FILE));
	const at = $derived(page % pages);
	const shown = $derived(pockets.slice(at * PER_FILE, (at + 1) * PER_FILE));
	const art = $derived(`a${pockets.length > 6 ? 12 : 6}_${binding(folder.id, folder.pockets)}`);
	const geometry = $derived(ACCORDIONS[art]);

	const place = ([x, y, w, h]: Box) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
</script>

<div class="lift" style:animation-name={at % 2 ? 'cab-lift2' : 'cab-lift'}>
	<div class="part {art}-back" aria-hidden="true" style={place(geometry.box.back)}></div>
	{#each geometry.p as k, i (k)}
		{@const name = shown[i]}
		{@const ticked = !!name && !!picked?.(name)}
		{@const up = ticked || (lifted === i && name !== undefined)}
		<div class="pocket" style:animation-name="cab-pocket" style:animation-delay="{180 + i * 28}ms">
			<div
				class="pkt"
				style:transform={up
					? `translate(${geometry.up[0]}px, ${geometry.up[1]}px)`
					: 'translate(0px, 0px)'}
			>
				<div
					class="part {art}-{k}"
					aria-hidden="true"
					style="{place(geometry.box[k])};filter:brightness({up ? 1.1 : 1})"
				></div>
				{#if name !== undefined}
					<button
						type="button"
						class="ptab"
						title={name ?? LOOSE}
						aria-label={name === null ? `Loose files in ${folder.name}` : `Pocket ${name}`}
						aria-pressed={picked && name !== null ? ticked : undefined}
						style:font-size="{(name ?? LOOSE).length > 11 ? 29 : 35}px"
						style:transform={flattenLabel(geometry.m[k], 256, 73)}
						onmouseenter={() => (lifted = i)}
						onmouseleave={() => (lifted = null)}
						onfocus={() => (lifted = i)}
						onblur={() => (lifted = null)}
						onclick={() => onopen(name)}>{ticked ? '✓ ' : ''}{name ?? LOOSE}</button
					>
				{/if}
			</div>
		</div>
	{/each}
	<div class="part {art}-front" aria-hidden="true" style={place(geometry.box.front)}></div>
	<h2 class="ptab" title={folder.name} style:transform={flattenLabel(geometry.m.front, 400, 104)}>
		{folder.name}
	</h2>
</div>
<div class="controls" style:animation-name="cab-veil">
	{#if pages > 1}
		<button
			type="button"
			class="pg"
			onclick={() => {
				page = (at + 1) % pages;
				lifted = null;
			}}>File {at + 1} of {pages}, next</button
		>
	{/if}
	<button type="button" class="shut" onclick={onback}>Put back</button>
</div>

<style lang="scss">
	.lift {
		position: absolute;
		inset: 0;
		animation: 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.part {
		position: absolute;
	}
	.pocket {
		position: absolute;
		inset: 0;
		animation: 420ms cubic-bezier(0.2, 0.8, 0.25, 1) both;
	}
	.pkt {
		position: absolute;
		inset: 0;
		transition: transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1);
	}
	.ptab {
		position: absolute;
		left: 0;
		top: 0;
		width: 256px;
		height: 73px;
		margin: 0;
		padding: 0 14px;
		box-sizing: border-box;
		border: 0;
		background: none;
		color: #2a2521;
		font-family: 'Special Elite', monospace;
		line-height: 86px;
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		transform-origin: 0 0;
		cursor: pointer;
		pointer-events: auto;
		&:focus-visible {
			outline: 4px solid #d9b877;
			outline-offset: 10px;
		}
	}
	h2.ptab {
		width: 400px;
		height: 104px;
		font-size: 44px;
		font-weight: 400;
		line-height: 116px;
		cursor: default;
	}
	.controls {
		position: absolute;
		right: 10px;
		top: 0;
		display: flex;
		gap: 8px;
		animation: 300ms ease 300ms both;
	}
</style>
