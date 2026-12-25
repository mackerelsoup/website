<script lang="ts">
	import './cabinet.scss';
	import { onMount, tick, untrack } from 'svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import Sidebar from './Sidebar.svelte';
	import Drawer from './Drawer.svelte';
	import Accordion from './Accordion.svelte';
	import Sheet from './Sheet.svelte';
	import Actions, { type Change, type Item } from './Actions.svelte';
	import {
		buildCabinet,
		cabinetHref,
		moveTargets,
		UNFILED,
		type CabinetIndex,
		type Contents,
		type Folder
	} from './model';

	let {
		index,
		base,
		path,
		loose,
		drawer,
		contents,
		canEdit,
		demo = false,
		usage = ''
	}: {
		index: CabinetIndex;
		/** URL of the cabinet, without a trailing slash. */
		base: string;
		/** Decoded path below the cabinet root: drawer label, folder, pocket, envelopes. */
		path: string[];
		/** The URL points at the loose files of `path`. */
		loose: boolean;
		/** `?drawer=`: which of several drawers sharing a label, or `unfiled`. */
		drawer: string | null;
		contents: Contents | Promise<Contents>;
		canEdit: boolean;
		/** Sample data: actions only say so. */
		demo?: boolean;
		usage?: string;
	} = $props();

	const PITCH = 207; // from one drawer to the next
	const WIDTH = 1540;
	const HEIGHT = 845;
	const SPARE = 4; // closed drawers that carry the cabinet past the window

	const cabinet = $derived(buildCabinet(index));
	const bays = $derived(cabinet.bays);
	const folders = $derived(cabinet.folders);
	const total = $derived(bays.length + SPARE);

	// --- where the URL points ---
	const openKey = $derived(
		path.length >= 2
			? cabinetHref('', path.slice(0, 2))
			: loose
				? cabinetHref('', path, true)
				: null
	);
	const open = $derived(openKey ? (folders.find((f) => f.key === openKey) ?? null) : null);
	const trail = $derived(open ? path.slice(2) : []);
	const loosePocket = $derived(!!open?.pockets && loose && !trail.length);
	const isAccordion = $derived(!!open?.pockets && !trail.length && !loosePocket);
	const here = $derived(
		cabinetHref(base, path, loose) + (drawer && !loose ? `?drawer=${drawer}` : '')
	);

	function locate(): number {
		if (open) return open.bay;
		const d = path.length
			? bays.findIndex((b) => !b.unfiled && b.label === path[0] && b.part === Number(drawer ?? 1))
			: drawer === UNFILED.toLowerCase()
				? bays.findIndex((b) => b.unfiled)
				: 0;
		if (d < 0)
			return Math.max(
				0,
				bays.findIndex((b) => !b.unfiled && b.label === path[0])
			);
		return d;
	}

	// --- what is out on screen ---
	let active = $state(untrack(locate));
	let previous = $state(-1); // still sliding shut, so it keeps its contents
	let selected = $state<string | null>(untrack(() => openKey));
	let hovered = $state<string | null>(null);
	let filter = $state('');
	let ready = $state(false); // the first drawer waits for the page to settle
	let vw = $state(1156);
	let vh = $state(900);
	let sidebar: Sidebar;
	let main: HTMLElement;
	let dialog = $state<HTMLElement>();
	let actions: Actions;
	let filed = $state<string | null>(null); // a new folder on its way into the drawer

	const query = $derived(filter.trim().toLowerCase());
	const byBay = $derived(Map.groupBy(folders, (f) => f.bay));

	const scale = $derived(Math.max(0.34, Math.min(2.4, vw / WIDTH, vh / HEIGHT)));
	const spare = $derived(vh - HEIGHT * scale);
	const camera = $derived(-active * PITCH + (active ? Math.min((spare / scale) * 0.5, 130) : 0));
	const dialogScale = $derived(
		(isAccordion ? Math.min(1.5, vw / 1060, vh / 830) : Math.min(1.5, vw / 960, vh / 850)) / scale
	);
	const dialogTransform = $derived(
		`translateY(${((spare * 0.5) / scale).toFixed(1)}px) scale(${dialogScale.toFixed(4)})`
	);
	const dialogLabel = $derived(
		open
			? `${isAccordion ? 'Accordion file' : trail.length > 1 ? 'Envelope' : 'Folder'} ${[open.name, ...trail].join(', ')}`
			: ''
	);

	// --- actions ---
	const abs = (p: readonly string[]) => [index.path, ...p].join('/');
	const below = (storagePath: string) =>
		storagePath.slice(index.path.length).split('/').filter(Boolean);
	/** The storage folder on screen: the open folder, or the drawer that is out. */
	const dir = $derived(
		abs(open ? path : bays[active] && !bays[active].unfiled ? [bays[active].label] : [])
	);

	// Selection covers one view: the open folder, or everything filed under one drawer label.
	let selecting = $state(false);
	let picked = $state.raw<Item[]>([]);
	const view = $derived(open ? here : `drawer ${bays[active]?.group}`);
	const pickedPaths = $derived(new Set(picked.map((i) => i.path)));
	const isPicked = (f: Folder) => !f.loose && pickedPaths.has(abs(f.path));
	const itemOf = (f: Folder): Item => ({ path: abs(f.path), directory: true });
	$effect(() => {
		void view;
		untrack(() => (picked = []));
	});

	function toggle(item: Item) {
		picked = pickedPaths.has(item.path)
			? picked.filter((i) => i.path !== item.path)
			: [...picked, item];
	}
	function stopSelecting() {
		selecting = false;
		picked = [];
	}
	async function pickAll() {
		const from = view;
		let all: Item[];
		if (!open) {
			const group = bays[active]?.group;
			all = folders.filter((f) => f.group === group && !f.loose).map(itemOf);
		} else if (isAccordion) {
			all = open.folders.map((n) => ({ path: abs([...path, n]), directory: true }));
		} else {
			const { entries } = await contents;
			all = (entries ?? []).map((e) => ({ path: e.filename, directory: e.type === 'directory' }));
		}
		if (from === view) picked = all.length === picked.length ? [] : all;
	}

	async function move(items: Item[]) {
		// envelopes beside the item, and every folder above it, may be deeper than the index
		const { entries } = await Promise.resolve(contents).catch(() => ({ entries: undefined }));
		const nearby = [
			...path.map((_, i) => abs(path.slice(0, i + 1))),
			...(entries ?? []).filter((e) => e.type === 'directory').map((e) => e.filename)
		];
		actions.move(
			items,
			moveTargets(
				index,
				items.map((i) => i.path),
				nearby
			)
		);
	}

	const TOOLS = {
		rename: (f: Folder) => actions.rename(itemOf(f)),
		move: (f: Folder) => move([itemOf(f)]),
		download: (f: Folder) => actions.download([abs(f.path)]),
		delete: (f: Folder) => actions.remove([itemOf(f)])
	};

	/** Load what an action changed, and follow the open folder if it was the one that changed. */
	async function changed({ created, renamed, moved, deleted }: Change) {
		stopSelecting();
		const current = abs(path);
		const holds = (p: string) => `${current}/`.startsWith(`${p}/`);
		const pairs =
			moved?.from.map((from) => [from, moved.to + from.slice(from.lastIndexOf('/'))]) ??
			(renamed ? [renamed] : []);
		const pair = pairs.find(([from]) => holds(from));
		const gone = deleted?.find(holds);

		clearTimeout(settle);
		const stay = { replaceState: true, keepFocus: true, noScroll: true, invalidateAll: true };
		if (pair) {
			await goto(cabinetHref(base, below(pair[1] + current.slice(pair[0].length)), loose), stay);
		} else if (gone) {
			const parent = below(gone).slice(0, -1);
			if (parent.length > 1) await goto(cabinetHref(base, parent), stay);
			else await goto((own = drawerHref(active)), stay);
		} else await invalidateAll();
		await tick();

		const landed = created ?? renamed?.[1];
		const at = landed ? below(landed) : [];
		const f = at.length === 2 && folders.find((x) => x.key === cabinetHref('', at));
		if (f) {
			selected = f.key;
			if (created) filed = f.key;
			filter = '';
			if (open && open !== f && created) close();
			setActive(f.bay);
			await tick();
			setTimeout(() => sidebar.reveal(f.key), 30);
		} else if (created && at.length === 1) {
			goDrawer(bays.findIndex((b) => !b.unfiled && b.label === at[0]));
		} else if (selected && !folders.some((x) => x.key === selected)) selected = null;
	}

	// a drawer added or taken away renumbers the others; stay with the one that is out
	let known = untrack(() => bays);
	$effect.pre(() => {
		const now = bays;
		untrack(() => {
			const was = known[active];
			known = now;
			if (!was) return;
			const to = now.findLastIndex(
				(b) => b.label === was.label && b.unfiled === was.unfiled && b.part <= was.part
			);
			const next = to < 0 ? Math.max(0, Math.min(active, now.length - 1)) : to;
			if (next === active) return;
			previous = -1;
			active = next;
		});
	});

	// --- URL ---
	// Set before a navigation whose result is already on screen, so its arrival changes nothing.
	let own = '';
	let settle: ReturnType<typeof setTimeout> | undefined;

	function drawerHref(d: number): string {
		const bay = bays[d];
		if (!bay) return base;
		if (bay.unfiled) return `${base}?drawer=${UNFILED.toLowerCase()}`;
		return cabinetHref(base, [bay.label]) + (bay.part > 1 ? `?drawer=${bay.part}` : '');
	}

	function visit(href: string, replaceState = false) {
		clearTimeout(settle);
		return goto(href, { replaceState, keepFocus: true, noScroll: true });
	}

	/** Move to a drawer. The URL follows once the scrolling has stopped, without adding history. */
	function setActive(d: number) {
		if (d === active) return;
		previous = active;
		active = d;
		clearTimeout(settle);
		settle = setTimeout(() => {
			if (open || !bays[active] || drawerHref(active) === here) return;
			own = drawerHref(active);
			visit(own, true);
		}, 600);
	}

	/** In the folder on screen; from a drawer, a new drawer is offered as well. */
	const newFolder = () => actions.create(open || dir === index.path ? [dir] : [dir, index.path]);

	function openFolder(f: Folder) {
		selected = f.key;
		hovered = null;
		sidebar.hold();
		visit(base + f.key);
	}

	function openInside(f: Folder, name: string | null) {
		selected = f.key;
		hovered = null;
		sidebar.hold();
		visit(name === null ? cabinetHref(base, f.path, true) : cabinetHref(base, [...f.path, name]));
	}

	function close() {
		own = drawerHref(active);
		visit(own);
	}

	/** One step up: envelope to pocket, pocket to accordion, accordion to drawer. */
	function back() {
		if (!open) return;
		if (loosePocket) visit(cabinetHref(base, path));
		else if (trail.length) visit(cabinetHref(base, path.slice(0, -1)));
		else close();
	}

	// back, forward and links move the cabinet to wherever the URL now points
	let shown = untrack(() => here);
	$effect(() => {
		const now = here;
		untrack(() => {
			if (now === shown) return;
			shown = now;
			if (now === own) return void (own = '');
			own = '';
			if (open) selected = open.key;
			const d = locate();
			if (d !== active) {
				setActive(d);
				clearTimeout(settle);
				sidebar.showDrawer(d);
			}
			if (selected) setTimeout(() => selected && sidebar.reveal(selected), 30);
		});
	});

	// the dialog takes focus as it opens and changes, and hands it back to the folder on closing
	let hadDialog = false;
	$effect(() => {
		void here;
		const isOpen = !!open;
		untrack(async () => {
			await tick();
			if (isOpen) dialog?.querySelector<HTMLElement>('.shut')?.focus({ preventScroll: true });
			else if (hadDialog && (!document.activeElement || document.activeElement === document.body))
				focusFolder();
			hadDialog = isOpen;
		});
	});

	const focusFolder = () =>
		selected &&
		main
			.querySelector<HTMLElement>(`[data-key="${CSS.escape(selected)}"]`)
			?.focus({ preventScroll: true });

	// --- moving around ---
	function goDrawer(d: number, keepList = false) {
		const to = Math.max(0, Math.min(total - 1, d));
		setActive(to);
		if (open) close();
		if (!keepList) sidebar.showDrawer(Math.min(bays.length - 1, to));
	}

	async function pick(f: Folder) {
		sidebar.hold();
		if (selecting && !open) {
			const sameView = f.group === bays[active]?.group;
			if (f.bay !== active) goDrawer(f.bay, true);
			// changing the view clears the selection, so let that happen first
			if (!sameView) await tick();
			if (!f.loose) toggle(itemOf(f));
			return;
		}
		if (f.key === selected && f.bay === active && !open) return openFolder(f);
		selected = f.key;
		goDrawer(f.bay, true);
		// after the row has started to unfold
		setTimeout(() => sidebar.reveal(f.key), 30);
	}

	/** Arrow keys flick through the drawer one folder at a time. */
	async function flick(step: number) {
		if (!folders.length) return;
		const j = folders.findIndex((f) => f.key === selected);
		const start = folders.findIndex((f) => f.bay === active);
		const f =
			folders[j < 0 ? Math.max(0, start) : Math.max(0, Math.min(folders.length - 1, j + step))];
		selected = f.key;
		setActive(f.bay);
		await tick();
		sidebar.reveal(f.key);
		focusFolder();
	}

	const STEPS: Record<string, number> = {
		ArrowDown: 1,
		ArrowRight: 1,
		ArrowUp: -1,
		ArrowLeft: -1,
		PageDown: 10,
		PageUp: -10
	};
	function onkeydown(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const t = e.target as HTMLElement;
		if (t.closest('input, textarea, dialog')) return;
		if (e.key === 'Escape') {
			if (selecting) stopSelecting();
			else if (open) back();
		} else if (!open && STEPS[e.key] && (t === document.body || main.contains(t))) {
			e.preventDefault();
			flick(STEPS[e.key]);
		}
	}

	// One deliberate scroll moves one drawer; the pause lets it finish rolling out.
	let turned = 0;
	let lastWheel = 0;
	let locked = 0;
	function onwheel(e: WheelEvent) {
		if (open) return;
		const now = Date.now();
		if (now - lastWheel > 240) turned = 0;
		lastWheel = now;
		if (now < locked) return;
		turned += e.deltaY;
		if (Math.abs(turned) < 50) return;
		const step = turned > 0 ? 1 : -1;
		turned = 0;
		locked = now + 520;
		goDrawer(Math.min(active + step, Math.max(bays.length - 1, active)));
	}

	// searching pulls out the drawer with the first match
	$effect(() => {
		const q = query;
		if (!q) return;
		untrack(() => {
			const first = folders.find((f) => f.name.toLowerCase().includes(q));
			if (!first) return;
			setActive(first.bay);
			if (open) close();
		});
	});

	onMount(() => {
		const t = setTimeout(() => {
			ready = true;
			if (selected) sidebar.reveal(selected, true);
			else if (active) sidebar.showDrawer(active, true);
		}, 300);
		return () => {
			clearTimeout(t);
			clearTimeout(settle);
		};
	});
</script>

<svelte:window {onkeydown} />

<div class="cabinet">
	<Sidebar
		bind:this={sidebar}
		bind:filter
		name={index.name}
		path={index.path}
		{bays}
		{folders}
		{active}
		{selected}
		{hovered}
		{canEdit}
		{usage}
		onhover={(key) => (hovered = key)}
		onpick={pick}
		onopen={openFolder}
		onopensub={openInside}
		ondrawer={(d) => goDrawer(d)}
		onscrollto={setActive}
		onjump={(f) => (selected = f.key)}
		{selecting}
		{isPicked}
		target={dir.slice(dir.lastIndexOf('/') + 1)}
		onselect={() => (selecting ? stopSelecting() : (selecting = true))}
		onupload={() => actions.upload(dir, false)}
		onuploadfolder={() => actions.upload(dir, true)}
		onnewfolder={newFolder}
		ontool={(tool, f) => TOOLS[tool](f)}
	/>

	<main
		aria-label="File cabinet"
		bind:this={main}
		bind:clientWidth={vw}
		bind:clientHeight={vh}
		{onwheel}
	>
		<div
			class="room"
			style:left="{Math.round((vw - WIDTH * scale) / 2)}px"
			style:transform="scale({scale})"
		>
			<div class="camera" inert={!!open} style:transform="translateY({camera.toFixed(1)}px)">
				<img
					src="/cabinet/base.webp"
					alt=""
					draggable="false"
					class="base"
					style:transform="translateY({(total - 1) * PITCH}px)"
				/>
				{#each Array(total).keys() as i (total - 1 - i)}
					{@const s = total - 1 - i}
					<div
						class="section sec{s % 3}"
						aria-hidden="true"
						style:transform="translateY({s * PITCH}px)"
					></div>
				{/each}
				<img
					src="/cabinet/captop.webp"
					alt=""
					draggable="false"
					class="captop"
					style:transform="scaleY({Math.max(0, (18.18 - 1.8 * active) / 18.18).toFixed(4)})"
				/>
				<img src="/cabinet/caplip.webp" alt="" draggable="false" class="caplip" />
				<!-- bottom drawer first, so each one overlaps the drawer below it -->
				{#each Array(total).keys() as i (total - 1 - i)}
					{@const s = total - 1 - i}
					{@const on = ready && s === active}
					<Drawer
						number={s + 1}
						y={(s * PITCH).toFixed(1)}
						bay={bays[s]}
						folders={s === previous || Math.abs(s - active) <= 1 ? (byBay.get(s) ?? []) : null}
						{on}
						shade={on && s < total - 1}
						{selected}
						{hovered}
						opened={open?.key ?? null}
						{query}
						canAdd={canEdit && (s < bays.length || (!bays.length && s === 0))}
						ondrawer={() => goDrawer(s)}
						onhover={(key) => (hovered = key)}
						onpick={pick}
						onnewfolder={newFolder}
						isPicked={selecting ? isPicked : undefined}
						{filed}
						onfiled={() => (filed = null)}
					/>
				{/each}
			</div>

			{#if open}
				<div
					class="veil"
					role="dialog"
					aria-label={dialogLabel}
					bind:this={dialog}
					style:animation-name="cab-veil"
				>
					<!-- Escape and Put back do the same from the keyboard -->
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
					<div class="outside" onclick={close}></div>
					{#if isAccordion}
						{#key open.key}
							<div class="accordion" style:transform={dialogTransform}>
								<Accordion
									folder={open}
									picked={selecting
										? (name) => pickedPaths.has(abs([...open.path, name]))
										: undefined}
									onopen={(name) => {
										if (!selecting) openInside(open, name);
										else if (name !== null)
											toggle({ path: abs([...open.path, name]), directory: true });
									}}
									onback={back}
								/>
							</div>
						{/key}
					{:else}
						{#key open.key}
							<div class="papers" style:transform={dialogTransform}>
								<Sheet
									folder={open}
									{trail}
									loose={loosePocket}
									{contents}
									picked={selecting ? pickedPaths : null}
									ontoggle={(e) => toggle({ path: e.filename, directory: e.type === 'directory' })}
									onopen={(name) => visit(cabinetHref(base, [...path, name]))}
									oncrumb={(n) => visit(cabinetHref(base, path.slice(0, 2 + n)))}
									onback={back}
									onretry={() => invalidateAll()}
								/>
							</div>
						{/key}
					{/if}
				</div>
			{/if}
		</div>
		<Actions bind:this={actions} {demo} onchange={changed}>
			{#if selecting}
				<div class="bar" role="toolbar" aria-label="Selection">
					<span role="status">{picked.length} selected</span>
					<button type="button" onclick={pickAll}>All</button>
					<button
						type="button"
						disabled={!picked.length}
						onclick={() => actions.download(picked.map((i) => i.path))}>Download</button
					>
					{#if canEdit}
						<button
							type="button"
							disabled={picked.length !== 1}
							onclick={() => actions.rename(picked[0])}>Rename</button
						>
						<button type="button" disabled={!picked.length} onclick={() => move(picked)}
							>Move</button
						>
						<button type="button" disabled={!picked.length} onclick={() => actions.remove(picked)}
							>Delete</button
						>
					{/if}
					<button type="button" class="end" onclick={stopSelecting}>Cancel</button>
				</div>
			{/if}
		</Actions>
	</main>
</div>

<style lang="scss">
	.cabinet {
		height: 100vh;
		min-height: 620px;
		display: flex;
		overflow: hidden;
		background: #0d0b09;
		color: #ded8cb;
		font-family: Geist, system-ui, sans-serif;
		font-size: 13px;
		line-height: normal;
		-webkit-font-smoothing: antialiased;
	}
	main {
		position: relative;
		flex: 999 1 620px;
		min-width: 0;
		height: 100%;
		overflow: hidden;
		background: radial-gradient(ellipse 85% 80% at 50% 35%, #24201c 0%, #171411 60%, #0e0c0a 100%);
	}
	img {
		position: absolute;
		max-width: none;
		pointer-events: none;
	}
	.room {
		position: absolute;
		top: 0;
		width: 1540px;
		height: 845px;
		transform-origin: 0 0;
	}
	.camera {
		position: absolute;
		inset: 0;
		transition: transform 900ms cubic-bezier(0.3, 0.6, 0.2, 1);
		will-change: transform;
	}
	.base {
		left: 130px;
		top: 275px;
		width: 1280px;
		height: 65px;
	}
	.section {
		position: absolute;
		left: 137px;
		top: 75px;
		width: 1266px;
		height: 210px;
		pointer-events: none;
	}
	.captop {
		left: 110px;
		top: -250px;
		width: 1320px;
		height: 320px;
		transform-origin: 50% 100%;
		transition: transform 900ms cubic-bezier(0.3, 0.6, 0.2, 1);
	}
	.caplip {
		left: 110px;
		top: 70px;
		width: 1320px;
		height: 30px;
	}
	.veil {
		position: absolute;
		left: -1500px;
		right: -1500px;
		top: -900px;
		bottom: -900px;
		background: rgba(9, 7, 5, 0.66);
		animation: 320ms ease both;
	}
	.outside {
		position: absolute;
		inset: 0;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 5px 6px 5px 16px;
		border: 1px solid #8c7a55;
		border-radius: 8px;
		background: #12100e;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
		span {
			margin-right: 10px;
			font-variant-numeric: tabular-nums;
			color: #a8a194;
		}
		button {
			height: 32px;
			padding: 0 12px;
			border: 0;
			border-radius: 6px;
			background: none;
			color: #d9b877;
			font: inherit;
			font-weight: 500;
			cursor: pointer;
			&:hover:not(:disabled) {
				background: rgba(217, 184, 119, 0.12);
				color: #f3dcab;
			}
			&:focus-visible {
				outline: 2px solid #d9b877;
				outline-offset: -2px;
			}
			&:disabled {
				color: #6d6558;
				cursor: default;
			}
		}
		.end {
			color: #c9c1b2;
		}
	}
	.papers {
		position: absolute;
		left: 50%;
		top: 1322px;
		margin: -385px 0 0 -430px;
		width: 860px;
		height: 770px;
		pointer-events: none;
	}
	.accordion {
		position: absolute;
		left: 50%;
		top: 1322px;
		margin: -400px 0 0 -520px;
		width: 1040px;
		height: 800px;
		pointer-events: none;
		filter: drop-shadow(0 30px 34px rgba(0, 0, 0, 0.6));
	}
</style>
