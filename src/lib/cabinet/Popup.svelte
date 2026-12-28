<script lang="ts" module>
	/** What can be done with `items`; the same everywhere they can be chosen. */
	export function actionsFor(files: Files, items: Item[]): (Place & { warn?: boolean })[] {
		if (!items.length) return [];
		const one = items.length === 1 ? items[0] : null;
		const edit = items.every((i) => i.edit);
		// a cabinet's name is part of who may use it, so it stays where and what it is
		const fixed = items.some((i) => isRootFolder(i.path) && i.directory);
		const { tools } = files;
		return [
			...(one && edit && !fixed
				? [{ name: 'Rename', icon: ICONS.pen, go: () => files.startRename(one) }]
				: []),
			...(edit && !fixed
				? [{ name: 'Move', icon: ICONS.move, go: () => ((files.sheet = null), tools.move(items)) }]
				: []),
			...(one && !one.directory
				? [{ name: 'Copy link', icon: ICONS.link, go: () => files.copyLink(one.path) }]
				: []),
			{
				name: 'Download',
				icon: ICONS.down,
				go: () => {
					files.sheet = null;
					tools.download(items.map((i) => i.path));
				}
			},
			...(edit
				? [
						{
							name: 'Delete',
							icon: ICONS.bin,
							warn: true,
							go: () => void (files.sheet = { kind: 'delete', items })
						}
					]
				: [])
		];
	}
</script>

<script lang="ts">
	import { formatBytes, formatModified } from '../../routes/cloud/files/format';
	import { count, type Files, type Item, type Place } from './files.svelte';
	import Icon from './Icon.svelte';
	import { ICONS } from './icons';
	import { cabinetFor, fileKind, inWords, isRootFolder, nameOf, type Holds } from './model';

	let {
		files,
		bottom
	}: {
		files: Files;
		/** A sheet from below, as in the panel. Otherwise a menu where it was asked for. */
		bottom: boolean;
	} = $props();

	type Option = Place & { warn?: boolean };

	const sheet = $derived(files.sheet);
	const items = $derived(
		sheet && (sheet.kind === 'menu' || sheet.kind === 'delete') ? sheet.items : []
	);
	const one = $derived(items.length === 1 ? items[0] : null);
	const dirs = $derived(items.filter((i) => i.directory).map((i) => i.path));

	// what a folder holds: all of it before a delete, otherwise only its first level
	$effect(() => {
		if (!sheet || !dirs.length) return;
		if (sheet.kind === 'delete') files.count(dirs.slice(0, 100), true);
		else if (one) files.count(dirs, false);
	});

	const title = $derived.by(() => {
		if (!sheet) return '';
		if (sheet.kind === 'places') return sheet.title;
		if (sheet.kind === 'add') return `Add to ${nameOf(sheet.to)}`;
		if (sheet.kind === 'delete')
			return one ? `Delete “${nameOf(one.path)}”?` : `Delete ${items.length} items?`;
		return count(items);
	});

	const sub = $derived.by(() => {
		if (!sheet) return '';
		if (sheet.kind === 'places') return sheet.sub ?? '';
		if (sheet.kind === 'delete') return whatGoes(items);
		if (sheet.kind !== 'menu' || !one) return '';
		const held = files.held.get(one.path);
		return [
			one.directory
				? held && inWords(held, !!cabinetFor(one.path))
				: `${fileKind(nameOf(one.path))}, ${formatBytes(one.size ?? 0)}`,
			one.lastmod && `changed ${formatModified(one.lastmod)}`
		]
			.filter(Boolean)
			.join(', ');
	});

	// the answer is usually quick, so its place stays blank first rather than showing other words
	const waiting = $derived(
		sheet?.kind === 'delete' && dirs.some((d) => !files.heldDeep.has(d) && files.counting(d))
	);

	function whatGoes(items: Item[]): string {
		const last = 'This can’t be undone.';
		if (!dirs.length) return last;
		if (waiting) return `Counting… ${last}`;
		const held = dirs.map((d) => files.heldDeep.get(d));
		if (!held.every((h): h is Holds => !!h))
			return `Folders are deleted with everything in them. ${last}`;
		const sum = held.reduce((a, b) => ({
			folders: a.folders + b.folders,
			files: a.files + b.files,
			whole: a.whole && b.whole
		}));
		// the ticked things themselves go too
		if (!one) {
			sum.folders += dirs.length;
			sum.files += items.length - dirs.length;
		}
		if (one && !sum.folders && !sum.files) return `${sum.whole ? 'It is empty. ' : ''}${last}`;
		const words = inWords(sum).replace(', ', ' and ');
		return `${one ? 'It holds' : 'That is'} ${sum.whole ? '' : 'at least '}${words}. ${last}`;
	}

	const options = $derived.by((): Option[] => {
		if (!sheet) return [];
		const { tools } = files;
		if (sheet.kind === 'places') return sheet.places;
		if (sheet.kind === 'add') {
			const { to, drawer, root } = sheet;
			const shut = (go: () => void) => () => {
				files.sheet = null;
				go();
			};
			return [
				{ name: 'New folder', icon: ICONS.newFolder, go: () => files.startCreate(to) },
				...(drawer && drawer !== to
					? [
							{
								name: 'New folder',
								note: `in ${nameOf(drawer)}`,
								icon: ICONS.newFolder,
								go: () => files.startCreate(drawer)
							}
						]
					: []),
				{ name: 'Upload files', icon: ICONS.upload, go: shut(() => tools.upload(to, false)) },
				{
					name: 'Upload folder',
					icon: ICONS.uploadFolder,
					go: shut(() => tools.upload(to, true))
				},
				...(root && root !== to
					? [
							{
								name: 'New drawer',
								note: `in ${nameOf(root)}`,
								icon: ICONS.drawer,
								go: () => files.startCreate(root)
							}
						]
					: [])
			];
		}
		if (sheet.kind !== 'menu') return [];
		const all: Option[] = [];
		if (one && !sheet.drawer) {
			const cabinet = one.directory && !!cabinetFor(one.path);
			all.push({
				name: cabinet ? 'Open cabinet' : one.directory ? 'Open folder' : 'Open',
				icon: cabinet ? ICONS.cabinet : one.directory ? ICONS.folder : ICONS.eye,
				go: () => files.open(one)
			});
		} else if (one && one.edit)
			all.push({
				name: 'Add to this drawer',
				icon: ICONS.newFolder,
				go: () => (files.sheet = { kind: 'add', to: one.path })
			});
		return [...all, ...actionsFor(files, items)];
	});
</script>

{#snippet list(size: number)}
	{#each options as o, i (i)}
		<button type="button" class="opt" class:warn={o.warn} onclick={o.go}>
			<Icon d={o.icon} {size} width={1.15} />
			<span class="cut">{o.name}</span>
			{#if o.note}<span class="aside">{o.note}</span>{/if}
		</button>
	{/each}
{/snippet}
{#snippet choice()}
	<button type="button" class="big" onclick={() => (files.sheet = null)}>Keep</button>
	<button type="button" class="big red" onclick={() => files.remove(items)}>Delete</button>
{/snippet}

{#if sheet}
	{@const from = document.activeElement}
	<!-- what was focused before gets the focus back, unless the choice moved it elsewhere -->
	<div
		class="over"
		class:bottom
		class:dim={sheet.kind === 'delete'}
		{@attach () => () => {
			if (
				from instanceof HTMLElement &&
				(document.activeElement ?? document.body) === document.body
			)
				from.focus({ preventScroll: true });
		}}
	>
		<button
			type="button"
			class="veil"
			aria-label="Close"
			tabindex="-1"
			onclick={() => (files.sheet = null)}
			oncontextmenu={(e) => {
				e.preventDefault();
				files.sheet = null;
			}}
		></button>
		{#key sheet}
			<div
				role="dialog"
				aria-modal="true"
				aria-label={title}
				class:rise={bottom}
				class:pop={!bottom}
				class:ask={!bottom && sheet.kind === 'delete'}
				{@attach (el) => {
					el.querySelector('button')?.focus({ preventScroll: true });
					if (bottom || sheet.kind === 'delete') return;
					// at the pointer, but inside the page
					const box = el.offsetParent!.getBoundingClientRect();
					const spot = ('spot' in sheet && sheet.spot) || { x: box.width / 2, y: 200 };
					const fit = (at: number, size: number, room: number) =>
						`${Math.round(Math.max(8, Math.min(at, room - size - 12)))}px`;
					el.style.left = fit(spot.x - box.left, el.offsetWidth, box.width);
					el.style.top = fit(spot.y - box.top + 6, el.offsetHeight, box.height);
				}}
			>
				{#if bottom}
					<h2>{title}</h2>
					{#if sub}<p class:waiting>{sub}</p>{/if}
					<div class="list">{@render list(18)}</div>
					{#if sheet.kind === 'delete'}<div class="pair">{@render choice()}</div>{/if}
				{:else if sheet.kind === 'delete'}
					<h2>{title}</h2>
					<p class:waiting>{sub}</p>
					<div class="pair">{@render choice()}</div>
				{:else}
					{@render list(17)}
				{/if}
			</div>
		{/key}
	</div>
{/if}

<style lang="scss">
	.over {
		position: absolute;
		inset: 0;
		z-index: 6;
		&.bottom {
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
		}
		&.dim:not(.bottom) {
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(8, 6, 5, 0.6);
		}
	}
	.veil {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: default;
	}
	h2 {
		margin: 0;
		font-size: 16px;
		line-height: 22px;
		font-weight: 600;
		color: #f3eee3;
		overflow-wrap: anywhere;
	}
	p {
		margin: 3px 0 0;
		font-size: 13px;
		line-height: 19px;
		color: #a8a194;
		overflow-wrap: anywhere;
	}
	.waiting {
		// a delay, not motion, so it also holds with reduced motion
		animation: cab-wait 500ms step-end !important;
	}
	@keyframes cab-wait {
		from {
			visibility: hidden;
		}
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}
	.rise {
		position: relative;
		max-height: 100%;
		box-sizing: border-box;
		overflow-y: auto;
		padding: 18px 0 14px;
		border-radius: 14px 14px 0 0;
		background: #1f1b17;
		box-shadow: 0 0 0 100vmax rgba(8, 6, 5, 0.6);
		animation: cab-rise 240ms cubic-bezier(0.2, 0.85, 0.25, 1);
		h2,
		p {
			padding: 0 24px;
		}
		.list {
			margin-top: 10px;
			padding: 0 12px;
		}
		.pair {
			padding: 6px 24px 0;
		}
	}
	.pop {
		width: 248px;
		padding: 6px;
		.opt {
			min-height: 36px;
			padding: 0 10px;
		}
	}
	.ask {
		position: relative;
		box-sizing: border-box;
		width: 380px;
		padding: 22px 24px 20px;
		h2 {
			font-size: 17px;
			line-height: 23px;
		}
		p {
			margin: 6px 0 20px;
			font-size: 14px;
			line-height: 20px;
		}
	}
</style>
