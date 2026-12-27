<script lang="ts">
	import { formatModified } from '../../routes/cloud/files/format';
	import { placeFolders, type Bay, type Folder } from './model';

	let {
		number,
		y,
		bay,
		folders,
		on,
		shade,
		selected,
		hovered,
		opened,
		query,
		canAdd,
		ondrawer,
		onhover,
		onpick,
		onnewfolder,
		isPicked,
		ticked: drawerTicked,
		filed,
		onfiled
	}: {
		number: number;
		y: string;
		/** Undefined for the spare drawers below the last one. */
		bay: Bay | undefined;
		/** Null while the drawer is shut, so its contents are not in the page. */
		folders: Folder[] | null;
		on: boolean;
		shade: boolean;
		selected: string | null;
		hovered: string | null;
		opened: string | null;
		query: string;
		/** Offer a new folder while there is room to show the button. */
		canAdd: boolean;
		ondrawer: () => void;
		onhover: (key: string | null) => void;
		onpick: (f: Folder) => void;
		onnewfolder: () => void;
		/** Given while selecting: which folders are ticked. */
		isPicked?: (f: Folder) => boolean;
		/** Given while selecting: whether the drawer itself is ticked. */
		ticked?: boolean;
		/** Key of a folder that was just created, which drops into place. */
		filed: string | null;
		onfiled: () => void;
	} = $props();

	const part = $derived(bay && bay.of > 1 ? `${bay.part} of ${bay.of}` : '');
	const placed = $derived(
		folders
			? placeFolders(folders, {
					selected,
					hovered,
					hit: query ? (f) => f.name.toLowerCase().includes(query) : undefined,
					picked: isPicked
				})
			: []
	);
	const holdsSelected = $derived(placed.some((p) => p.folder.key === selected));
</script>

<section aria-label="Drawer {number}" style:transform="translateY({y}px)">
	<div class="shade" aria-hidden="true" style:opacity={shade ? 1 : 0}></div>
	<div class="mouth">
		<div class="pull" class:on>
			<img src="/cabinet/inner.webp" alt="" draggable="false" class="inner" />
			<img src="/cabinet/outer.webp" alt="" draggable="false" class="outer" />
			<div class="contents">
				{#if canAdd && folders && !query && placed.length < 14}
					<button type="button" class="add" onclick={onnewfolder}>+ New folder</button>
				{/if}
				{#each placed as p, j (p.folder.key)}
					{@const f = p.folder}
					{@const isSel = f.key === selected}
					{@const ticked = !!isPicked?.(f)}
					<div
						class="slot"
						style:transform="translateY({p.top.toFixed(1)}px) scale({p.scale.toFixed(4)})"
					>
						<div
							class="lifted"
							class:filed={f.key === filed}
							onanimationend={f.key === filed ? onfiled : undefined}
							style:transform="translate({p.x}px, {p.y}px)"
							style:filter="brightness({p.brightness})"
							style:opacity={f.key === opened ? 0 : 1}
						>
							<div class="art {f.cls}" class:flip={p.flip} aria-hidden="true"></div>
							<span
								class="tab t-typed"
								aria-hidden="true"
								style:left="{(p.tab - 85).toFixed(1)}px"
								style:top="{(-32 - p.rise).toFixed(1)}px"
							></span>
							<span
								class="name"
								aria-hidden="true"
								style:left="{(p.tab - 63).toFixed(1)}px"
								style:top="{(-22 - p.rise).toFixed(1)}px"
								>{#if ticked}<b>✓</b>{/if}
								{f.name}</span
							>
							<button
								type="button"
								class="folder"
								data-key={f.key}
								title={f.name.length > 14 ? f.name : undefined}
								aria-label="Folder {f.name}, modified {formatModified(f.modified)}"
								aria-pressed={isPicked ? ticked : isSel}
								tabindex={isSel || (!holdsSelected && j === 0) ? 0 : -1}
								onmouseenter={() => onhover(f.key)}
								onmouseleave={() => onhover(null)}
								onfocus={() => onhover(f.key)}
								onblur={() => onhover(null)}
								onclick={() => onpick(f)}
							></button>
						</div>
					</div>
				{/each}
			</div>
			<img src="/cabinet/fore.webp" alt="" draggable="false" class="fore" />
			<button
				type="button"
				class="dfront"
				aria-pressed={on && bay && !bay.unfiled ? drawerTicked : undefined}
				aria-label="{on && drawerTicked !== undefined ? 'Select' : 'Open'} drawer {number}, {bay
					? [bay.label, part].filter(Boolean).join(' ')
					: 'empty'}"
				onclick={ondrawer}
			></button>
			<div class="label">
				{(drawerTicked ? '✓ ' : '') + (bay?.label ?? '')}{#if part}<span>, {part}</span>{/if}
			</div>
		</div>
	</div>
</section>

<style lang="scss">
	section {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 0;
	}
	img {
		position: absolute;
		max-width: none;
		pointer-events: none;
	}
	button {
		cursor: pointer;
	}
	.shade {
		position: absolute;
		left: 143px;
		top: 749px;
		width: 1254px;
		height: 190px;
		background: linear-gradient(
			180deg,
			rgba(5, 3, 2, 0.82) 0%,
			rgba(5, 3, 2, 0.78) 40%,
			rgba(5, 3, 2, 0) 100%
		);
		transition: opacity 600ms;
		pointer-events: none;
	}
	/* hides whatever is still behind the front of the cabinet */
	.mouth {
		position: absolute;
		left: 0;
		top: 0;
		width: 1px;
		height: 1px;
		clip-path: polygon(-1500px 91.1px, 3100px 91.1px, 3100px 4000px, -1500px 4000px);
	}
	.pull {
		position: absolute;
		left: 0;
		top: 0;
		transform-origin: 770px -2030px;
		transform: scale(0.8063);
		transition: transform 760ms cubic-bezier(0.45, 0.05, 0.3, 1);
		&.on {
			transform: scale(1);
			transition: transform 1150ms cubic-bezier(0.4, 0.12, 0.2, 1) 60ms;
		}
	}
	.inner {
		left: 10px;
		top: 100px;
		width: 1520px;
		height: 710px;
	}
	/* Two-stage runner. The outer rail rides just behind the drawer front until it reaches its stop,
	   then only the inner rail on the drawer keeps going. Closing runs the same way in reverse. */
	.outer {
		left: 10px;
		top: 80px;
		width: 1520px;
		height: 400px;
		transform-origin: 760px -2110px;
		transform: scale(1.1214);
		transition: transform 760ms
			linear(
				0,
				0.0037,
				0.0089,
				0.0157,
				0.0244,
				0.035,
				0.0477,
				0.0628,
				0.0804,
				0.1009,
				0.1244,
				0.1513,
				0.1819,
				0.2166,
				0.2557,
				0.2995,
				0.3483,
				0.4022,
				0.4612,
				0.5251,
				0.5935,
				0.6654,
				0.7398,
				0.8157,
				0.8918,
				0.967,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1,
				1
			);
	}
	.on .outer {
		transform: scale(1);
		transition: transform 1150ms
			linear(
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0.0424,
				0.1258,
				0.2039,
				0.276,
				0.3421,
				0.4025,
				0.4574,
				0.5074,
				0.5528,
				0.5942,
				0.6319,
				0.6664,
				0.6979,
				0.7267,
				0.7531,
				0.7773,
				0.7995,
				0.82,
				0.8387,
				0.8559,
				0.8717,
				0.8862,
				0.8995,
				0.9117,
				0.9228,
				0.933,
				0.9422,
				0.9506,
				0.9582,
				0.965,
				0.9711,
				0.9765,
				0.9813,
				0.9854,
				0.989,
				0.992,
				0.9946,
				0.9966,
				0.9981,
				0.9992,
				0.9998,
				1
			)
			60ms;
	}
	.contents {
		visibility: hidden;
		transition: visibility 0s linear 760ms;
	}
	.on .contents {
		visibility: visible;
		transition-delay: 0ms;
	}
	.add {
		position: absolute;
		left: 700px;
		top: 167px;
		width: 140px;
		height: 32px;
		padding: 0;
		border: 0;
		background: none;
		color: #cfc6b6;
		font: inherit;
		font-size: 14px;
		&:hover {
			color: #fffaf0;
		}
	}
	.slot {
		position: absolute;
		left: 770px;
		top: 0;
		width: 0;
		height: 0;
		transform-origin: 0 0;
		transition: transform 420ms cubic-bezier(0.25, 0.9, 0.3, 1);
	}
	/* v19's drop into the drawer; translate, because transform places the folder */
	.filed {
		animation: cab-file 700ms cubic-bezier(0.2, 0.8, 0.25, 1) 500ms both;
	}
	b {
		color: #8a3b22;
	}
	.lifted {
		transform-origin: 0 0;
		transition:
			transform 340ms cubic-bezier(0.2, 0.85, 0.3, 1),
			filter 240ms,
			opacity 200ms;
	}
	.art {
		position: absolute;
		left: -616px;
		top: -27px;
		width: 1232px;
		height: 225px;
		pointer-events: none;
		&.flip {
			transform: scaleX(-1);
		}
	}
	.tab {
		position: absolute;
		width: 170px;
		height: 58.75px;
		pointer-events: none;
	}
	.name {
		position: absolute;
		width: 126px;
		height: 36px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-family: 'Special Elite', monospace;
		font-size: 17px;
		line-height: 36px;
		text-align: center;
		color: #2a2521;
		transform: translateY(4px);
		pointer-events: none;
	}
	.folder {
		position: absolute;
		left: -594px;
		top: -14px;
		width: 1188px;
		height: 190px;
		padding: 0;
		border: 0;
		border-radius: 6px;
		background: none;
	}
	.add:focus-visible,
	.folder:focus-visible {
		outline: 2px solid #d9b877;
		outline-offset: 1px;
	}
	.fore {
		left: -5px;
		top: 575px;
		width: 1550px;
		height: 260px;
	}
	.dfront {
		position: absolute;
		left: 17px;
		top: 611px;
		width: 1507px;
		height: 214px;
		padding: 0;
		border: 0;
		border-radius: 4px;
		background: none;
		transition: background 200ms;
		&:hover {
			background: rgba(255, 225, 180, 0.05);
		}
		&:focus-visible {
			outline: 2px solid #d9b877;
			outline-offset: -6px;
		}
	}
	.label {
		position: absolute;
		left: 612.7px;
		top: 696.4px;
		width: 315px;
		height: 42.9px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-family: 'Special Elite', monospace;
		font-size: 19.04px;
		line-height: 42.9px;
		text-align: center;
		transform: translateY(3.2px);
		color: #2a2521;
		pointer-events: none;
		span {
			font-size: 0.8em;
			opacity: 0.85;
		}
	}
</style>
