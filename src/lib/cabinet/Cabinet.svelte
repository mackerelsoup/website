<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { goto, invalidateAll } from '$app/navigation';
	import Drawer from './Drawer.svelte';
	import Accordion from './Accordion.svelte';
	import Sheet from './Sheet.svelte';
	import Panel, { type Crumb } from './Panel.svelte';
	import { itemOf as entryItem, type Change, type Files, type Item } from './files.svelte';
	import {
		cabinetHref,
		follow,
		UNFILED,
		type Bay,
		type CabinetIndex,
		type Contents,
		type Entry,
		type Folder
	} from './model';

	let {
		files,
		index,
		cabinet,
		open,
		path,
		loose,
		drawer,
		contents,
		entries,
		failed,
		canEdit,
		narrow,
		space,
		title,
		crumbs,
		onlist,
		onswitch
	}: {
		files: Files;
		index: CabinetIndex;
		/** The index, split into drawers. */
		cabinet: { bays: Bay[]; folders: Folder[] };
		/** The folder that is out of its drawer. */
		open: Folder | null;
		/** Decoded path below the cabinet root: drawer label, folder, pocket, envelopes. */
		path: string[];
		/** The URL points at the loose files of `path`. */
		loose: boolean;
		/** `?drawer=`: which of several drawers sharing a label, or `unfiled`. */
		drawer: string | null;
		contents: Contents | Promise<Contents>;
		/** The same for the panel, null until they are in. */
		entries: Entry[] | null;
		failed: boolean;
		canEdit: boolean;
		/** Only the panel fits. */
		narrow: boolean;
		space: { used: number; free: number; total: number } | null;
		title: string;
		crumbs: Crumb[];
		onlist: () => void;
		onswitch: () => void;
	} = $props();

	const PITCH = 207; // from one drawer to the next
	const WIDTH = 1540;
	const HEIGHT = 845;
	const SPARE = 4; // closed drawers that carry the cabinet past the window

	/** URL of the cabinet, without a trailing slash. */
	const base = $derived(cabinetHref('/cloud', [index.name]));
	const bays = $derived(cabinet.bays);
	const folders = $derived(cabinet.folders);
	const total = $derived(bays.length + SPARE);

	// --- where the URL points ---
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
	let selected = $state<string | null>(untrack(() => open?.key ?? null));
	let hovered = $state<string | null>(null);
	let ready = $state(false); // the first drawer waits for the page to settle
	let vw = $state(1156);
	let vh = $state(900);
	let panel: Panel;
	let main = $state<HTMLElement>();
	let dialog = $state<HTMLElement>();
	let filed = $state<string | null>(null); // a new folder on its way into the drawer

	const query = $derived(open ? '' : files.query.trim().toLowerCase());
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
	/** The drawer that is out. */
	const drawerDir = $derived(
		abs(bays[active] && !bays[active].unfiled ? [bays[active].label] : [])
	);
	/** Where uploads and new folders go: the open folder, else the highlighted one, else the drawer. */
	const dir = $derived.by(() => {
		if (open) return abs(path);
		const f = folders.find((x) => x.key === selected && x.bay === active);
		return f ? abs(f.path) : drawerDir;
	});

	const selecting = $derived(files.selecting);
	const itemOf = (f: Folder): Item => ({
		path: abs(f.path),
		directory: true,
		edit: canEdit,
		lastmod: f.modified
	});
	const isPicked = (f: Folder) => !f.loose && files.paths.has(abs(f.path));
	const drawerItem = (d: number): Item | null =>
		bays[d] && !bays[d].unfiled
			? { path: abs([bays[d].label]), directory: true, edit: canEdit }
			: null;
	const isDrawerPicked = (d: number) => files.paths.has(drawerItem(d)?.path ?? '');
	function pickDrawer(d: number) {
		const item = drawerItem(d);
		if (item) files.toggle(item);
	}

	/** Load what an action changed, and follow the open folder if it was the one that changed. */
	export async function changed(c: Change) {
		const { created, renamed } = c;
		if (!created) files.stopSelecting(); // a new folder is often made to move the ticked items into
		const current = abs(path);
		const next = follow(c, current);

		clearTimeout(settle);
		const stay = { replaceState: true, keepFocus: true, noScroll: true, invalidateAll: true };
		if (next === current) await invalidateAll();
		else {
			const to = below(next);
			const gone = !!c.deleted;
			if (to.length > 1) await goto(cabinetHref(base, to, loose && !gone), stay);
			else if (!to.length) await goto(base, stay);
			// a folder moved out to become a drawer, or the drawer the deleted folder was in
			else if (gone && path.length > 1) await goto((own = drawerHref(active)), stay);
			else await goto(cabinetHref(base, to, loose && !gone && !!open), stay);
		}
		await tick();

		const landed = created ?? renamed?.[1];
		const at = landed ? below(landed) : [];
		const key = at.length === 2 ? cabinetHref('', at) : null;
		if (key && !folders.some((x) => x.key === key)) {
			// another reload, such as the one after an upload, cut this one short
			await invalidateAll();
			await tick();
		}
		const f = key && folders.find((x) => x.key === key);
		if (f && (created || !open || open === f)) {
			selected = f.key;
			if (created) filed = f.key;
			if (open && open !== f && created) close();
			setActive(f.bay);
			await tick();
			setTimeout(() => panel.reveal(f.key), 30);
		} else if (at.length === 1 && (created || !open)) {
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
	let opening: ReturnType<typeof setTimeout> | undefined; // a folder waiting for its drawer
	function cancelOpening() {
		clearTimeout(opening);
		opening = undefined;
	}

	function drawerHref(d: number): string {
		const bay = bays[d];
		if (!bay) return base;
		if (bay.unfiled) return `${base}?drawer=${UNFILED.toLowerCase()}`;
		return cabinetHref(base, [bay.label]) + (bay.part > 1 ? `?drawer=${bay.part}` : '');
	}

	async function visit(href: string, replaceState = false) {
		clearTimeout(settle);
		cancelOpening();
		if (!(await files.go(href, { replaceState })) && own === href) own = '';
	}

	/** Move to a drawer. The URL follows once the scrolling has stopped, without adding history. */
	function setActive(d: number) {
		cancelOpening();
		if (d === active) return;
		previous = active;
		active = d;
		clearTimeout(settle);
		settle = setTimeout(() => {
			dropSelected();
			if (open || !bays[active] || drawerHref(active) === here) return;
			own = drawerHref(active);
			visit(own, true);
		}, 600);
	}

	/** A highlighted folder is where uploads go, so none stays highlighted in a shut drawer. */
	function dropSelected() {
		if (!open && folders.find((f) => f.key === selected)?.bay !== active) selected = null;
	}

	function openFolder(f: Folder) {
		selected = f.key;
		hovered = null;
		panel.hold();
		visit(base + f.key);
	}

	function openInside(f: Folder, name: string | null) {
		selected = f.key;
		hovered = null;
		panel.hold();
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
				dropSelected();
				panel.showDrawer(d);
			}
			if (selected) setTimeout(() => selected && panel.reveal(selected), 30);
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

	/** Going back to the cabinet, or to a drawer, only puts the folder away. */
	const trailUp = $derived(
		crumbs.map((c, i): Crumb => {
			if (!open || i > 1) return c;
			return i ? { ...c, go: () => goDrawer(open.bay) } : { ...c, go: close };
		})
	);

	const focusFolder = () =>
		selected &&
		main
			?.querySelector<HTMLElement>(`[data-key="${CSS.escape(selected)}"]`)
			?.focus({ preventScroll: true });

	// --- moving around ---
	function goDrawer(d: number, keepList = false) {
		const to = Math.max(0, Math.min(total - 1, d));
		setActive(to);
		if (open) close();
		if (!keepList) panel.showDrawer(Math.min(bays.length - 1, to));
	}

	function pick(f: Folder) {
		panel.hold();
		if (selecting) {
			// loose files have no folder of their own to tick
			if (f.loose) return openFolder(f);
			files.toggle(itemOf(f));
			return setActive(f.bay);
		}
		if (f.bay === active || narrow) return openFolder(f);
		selected = f.key;
		setActive(f.bay);
		if (drawerHref(active) !== here) visit((own = drawerHref(active)), true);
		// let the drawer roll out first
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		opening = setTimeout(() => openFolder(f), still ? 0 : 850);
		setTimeout(() => panel.reveal(f.key), 30);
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
		panel.reveal(f.key);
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
		if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
		const t = e.target as HTMLElement;
		if (t.closest('dialog')) return;
		if (e.key === 'Escape') {
			if (!files.escape() && open) back();
			return;
		}
		if (t.closest('input, textarea') || files.sheet) return;
		if (!open && STEPS[e.key] && (t === document.body || main?.contains(t))) {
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
		});
	});

	onMount(() => {
		const t = setTimeout(() => {
			ready = true;
			if (selected) panel.reveal(selected, true);
			else if (active) panel.showDrawer(active, true);
		}, 300);
		return () => {
			clearTimeout(t);
			clearTimeout(settle);
			cancelOpening();
		};
	});
</script>

<svelte:window {onkeydown} />

<Panel
	bind:this={panel}
	{files}
	{title}
	crumbs={trailUp}
	{entries}
	{failed}
	{narrow}
	{space}
	addTo={canEdit ? (open ? { to: dir } : { to: dir, drawer: drawerDir, root: index.path }) : null}
	canList={!narrow}
	{onlist}
	onswitch={open ? undefined : onswitch}
	drawers={open
		? null
		: {
				bays,
				folders,
				active,
				selected,
				hovered,
				canEdit,
				path: index.path,
				onhover: (key) => (hovered = key),
				onpick: pick,
				onopen: openFolder,
				ondrawer(d) {
					if (selecting) {
						pickDrawer(d);
						return goDrawer(d, true);
					}
					selected = null;
					goDrawer(d);
				},
				onscrollto(d) {
					if (!opening) setActive(d);
				},
				onjump: (f) => (selected = f.key)
			}}
/>

{#if !narrow}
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
						ondrawer={() => {
							if (selecting && s === active) return pickDrawer(s);
							selected = null;
							goDrawer(s);
						}}
						ticked={selecting ? isDrawerPicked(s) : undefined}
						onhover={(key) => (hovered = key)}
						onpick={pick}
						onnewfolder={() => files.startCreate(drawerDir)}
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
										? (name) => files.paths.has(abs([...open.path, name]))
										: undefined}
									onopen={(name) => {
										if (!selecting) openInside(open, name);
										else if (name !== null)
											files.toggle({
												path: abs([...open.path, name]),
												directory: true,
												edit: canEdit
											});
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
									picked={selecting ? files.paths : null}
									ontoggle={(e) => files.toggle(entryItem(e))}
									onopen={(name) => visit(cabinetHref(base, [...path, name]))}
									oncrumb={(n) => visit(cabinetHref(base, path.slice(0, 2 + n)))}
									onback={back}
									onretry={() => files.reconnect()}
								/>
							</div>
						{/key}
					{/if}
				</div>
			{/if}
		</div>
	</main>
{/if}

<style lang="scss">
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
