<script lang="ts" module>
	// what was on screen before, so that the next layout comes in from the side it is on
	let last = '';
</script>

<script lang="ts">
	import './cabinet.scss';
	import './files.scss';
	import { tick, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { goto, invalidateAll, preloadData } from '$app/navigation';
	import { uploads } from '../../routes/cloud/files/upload.svelte';
	import Actions from './Actions.svelte';
	import Cabinet from './Cabinet.svelte';
	import Explorer from './Explorer.svelte';
	import { Files, itemOf, type Change, type Item, type Place } from './files.svelte';
	import { ICONS } from './icons';
	import {
		buildCabinet,
		cabinetFor,
		cabinetHref,
		folderHref,
		follow,
		moveTargets,
		nameOf,
		parentOf,
		type CabinetIndex,
		type Contents,
		type Entry
	} from './model';
	import Panel, { type Crumb } from './Panel.svelte';
	import RequestFolder from './RequestFolder.svelte';

	let {
		path,
		contents,
		canEdit,
		space,
		index = null,
		loose = false,
		listed = false,
		drawer = null,
		request = null
	}: {
		/** Storage path of the folder the URL points at. */
		path: string;
		contents: Contents | Promise<Contents>;
		canEdit: boolean;
		space: { used: number; free: number; total: number } | null;
		/** The cabinet the folder is in, if it is in one. */
		index?: CabinetIndex | null;
		/** The URL points at the loose files of the folder. */
		loose?: boolean;
		/** Show the full list instead of the cabinet. */
		listed?: boolean;
		/** `?drawer=`: which of several drawers sharing a label, or `unfiled`. */
		drawer?: string | null;
		/** Whether the person can ask for a folder of their own, or already has. */
		request?: 'pending' | 'eligible' | null;
	} = $props();

	const phone = new MediaQuery('max-width: 759px', false);
	const narrow = $derived(phone.current);
	const full = $derived(!narrow && (!index || listed));

	// --- where we are ---
	const below = $derived(index ? path.split('/').slice(3) : []);
	const cabinet = $derived(index && buildCabinet(index));
	/** The folder taken out of its drawer. */
	const open = $derived.by(() => {
		if (!cabinet || full || (below.length < 2 && !loose)) return null;
		const key =
			below.length < 2 ? cabinetHref('', below, true) : cabinetHref('', below.slice(0, 2));
		return cabinet.folders.find((f) => f.key === key) ?? null;
	});
	const rooted = $derived(!!cabinet && !full && !open);
	const at = $derived(rooted ? index!.path : path);

	const files = new Files({
		get at() {
			return at;
		},
		get full() {
			return full;
		},
		get rooted() {
			return rooted;
		},
		get listRoot() {
			return index && full ? index.path : null;
		}
	});

	// --- what is in the folder ---
	// The list stays while the same folder loads again, and empties for another one.
	const key = $derived(`${path}?${loose}`);
	let arrived = $state.raw<{ key: string; contents: Contents } | null>(null);
	const now = $derived(
		contents instanceof Promise ? (arrived?.key === key ? arrived.contents : null) : contents
	);
	$effect(() => {
		const from = contents;
		const to = key;
		let left = false;
		files.loadedAt = Date.now();
		if (from instanceof Promise)
			from.then(
				(c) => left || (arrived = { key: to, contents: c }),
				() => left || (arrived = { key: to, contents: { error: true } })
			);
		return () => (left = true);
	});
	const entries = $derived(now?.entries ?? null);

	// another folder starts afresh; ticks only stay while selecting
	let was = untrack(() => at);
	$effect.pre(() => {
		if (at === was) return;
		was = at;
		untrack(() => {
			files.query = '';
			files.edit = files.sheet = null;
			if (!files.selecting) files.picked = [];
		});
	});

	// --- layouts ---
	let way = $state('');
	$effect.pre(() => {
		const to = narrow ? 'phone' : full ? 'full' : 'cabinet';
		untrack(() => {
			if (to === last) return;
			way = !last || last === 'phone' || to === 'phone' ? '' : to === 'full' ? 'goOut' : 'goIn';
			last = to;
			files.sheet = null;
			// a highlighted row is not a tick, and no ticks is no reason to keep selecting
			if (!files.selecting) files.picked = [];
			else if (!files.picked.length) files.selecting = false;
		});
	});

	// --- search: everything below the folder, on the server ---
	const wanted = $derived(files.query.trim());
	$effect(() => {
		const params = new URLSearchParams({ path: at, q: wanted });
		void files.epoch;
		files.found = null;
		files.searchFailed = false;
		// the rows are other ones now, so a highlighted one is gone
		if (!untrack(() => files.selecting)) files.picked = [];
		if (!wanted) return;
		const control = new AbortController();
		const t = setTimeout(async () => {
			try {
				const res = await fetch(`/cloud/api/search?${params}`, { signal: control.signal });
				if (!res.ok) throw new Error();
				const { found, whole }: { found: Entry[]; whole: boolean } = await res.json();
				files.found = { entries: found, whole };
			} catch {
				if (control.signal.aborted) return;
				files.searchFailed = true;
				files.reachable();
			}
		}, 250);
		return () => {
			clearTimeout(t);
			control.abort();
		};
	});

	// what the folders in the list hold; the cabinet's own list does not show it
	const listing = $derived<Entry[]>(
		(wanted ? files.found?.entries : rooted ? null : entries) ?? []
	);
	$effect(() => {
		if (!full && !narrow) return;
		void files.epoch;
		const top = at === '/cloud';
		// ponytail: the first 200 folders only; count on scroll if longer lists turn up
		const dirs = listing.flatMap((e) => (e.type === 'directory' ? e.filename : [])).slice(0, 200);
		const control = new AbortController();
		untrack(async () => {
			for (let i = 0; i < dirs.length && !control.signal.aborted; i += 25)
				await files.count(dirs.slice(i, i + 25), false, control.signal);
			if (!top || narrow) return;
			// one at a time: a batch shares one time limit and can return partial totals
			for (const cabinet of dirs.filter((p) => cabinetFor(p))) {
				if (control.signal.aborted) break;
				await files.count([cabinet], true, control.signal);
			}
		});
		return () => control.abort();
	});

	// --- after an action ---
	let shelf = $state<Cabinet>();
	let table = $state<Explorer>();
	files.onchange = (c) => (shelf ? shelf.changed(c) : changed(c));

	async function changed(c: Change) {
		if (!c.created) files.stopSelecting(); // a new folder is often made to move ticked items into
		const to = follow(c, path);
		if (to === path) await invalidateAll();
		else
			await goto(files.hrefOf(to), {
				replaceState: true,
				keepFocus: true,
				noScroll: true,
				invalidateAll: true
			});
		const landed = c.created ?? c.renamed?.[1];
		if (!landed) return;
		await contents;
		await tick();
		const e = entries?.find((x) => x.filename === landed);
		if (!e || !table) return;
		if (!files.selecting) files.picked = [itemOf(e)];
		table.reveal(landed);
	}

	$effect(() => {
		const settled = (saved: number, failed: number, skipped: number) => {
			const done = saved
				? `Uploaded ${saved} ${saved === 1 ? 'file' : 'files'}`
				: 'Nothing uploaded';
			if (!failed) files.tell(skipped ? `${done}, skipped ${skipped}` : done);
			if (saved || skipped) files.refresh();
		};
		uploads.onsettled = settled;
		return () => {
			if (uploads.onsettled === settled) uploads.onsettled = null;
		};
	});

	/** Folders the items can go to, as far as they are known here. */
	function targets(items: Item[]): string[] {
		const nearby = (entries ?? []).filter((e) => e.type === 'directory' && e.edit);
		const above: string[] = [];
		for (let p = path; p !== '/' && p !== '/cloud'; p = parentOf(p)) above.unshift(p);
		return moveTargets(
			index ?? undefined,
			items.map((i) => i.path),
			[...above, ...nearby.map((e) => e.filename)]
		);
	}

	// --- the way up ---
	const nameFor = (p: string) => (p === '/' ? 'storage' : nameOf(p));
	const title = $derived(loose && !full ? 'Loose files' : nameFor(at));
	const crumbs = $derived.by(() => {
		const up: Crumb[] = [];
		// the loose files of a folder are one step below it
		let p = loose && open ? `${path}/` : at;
		while (p !== '/cloud' && p !== '/') {
			p = parentOf(p);
			// inside a cabinet the panel starts at the cabinet
			if (p === '/cloud' && open) break;
			up.unshift({
				name: nameFor(p),
				href: files.hrefOf(p),
				icon: cabinetFor(p) ? ICONS.cabinet : p === '/cloud' ? ICONS.list : ICONS.folder
			});
		}
		return up;
	});

	async function switchCabinet() {
		const all: Place = {
			name: 'All of /cloud',
			icon: ICONS.list,
			go: () => {
				files.sheet = null;
				files.go('/cloud');
			}
		};
		let names: string[] = [];
		try {
			const page = await preloadData('/cloud');
			if (page.type === 'loaded' && page.data.path === '/cloud')
				names = ((page.data.contents as Contents | undefined)?.entries ?? [])
					.filter((e) => e.type === 'directory' && cabinetFor(e.filename))
					.map((e) => e.basename);
		} catch {
			if (!(await files.reachable())) return;
		}
		files.sheet = {
			kind: 'places',
			title: 'Cabinets',
			places: [
				...names.map((name) => {
					const here = name === index?.name;
					return {
						name,
						icon: ICONS.cabinet,
						note: here ? 'Open' : undefined,
						go: () => {
							files.sheet = null;
							if (!here) files.go(folderHref(`/cloud/${name}`));
						}
					};
				}),
				all
			]
		};
	}
</script>

<svelte:window
	onkeydown={(e) => {
		// the explorer and the cabinet have keys of their own
		if (e.key === 'Escape' && !e.defaultPrevented && !full && !index) files.escape();
	}}
/>

{#snippet asking()}
	{#if request}<RequestFolder {files} pending={request === 'pending'} />{/if}
{/snippet}

<div class="cabinet {way}">
	{#if full}
		<Explorer
			bind:this={table}
			{files}
			{title}
			{crumbs}
			{entries}
			locked={now?.locked}
			failed={!!now?.error}
			canAdd={canEdit}
			cabinetHref={index ? folderHref(path) : null}
			{space}>{@render asking()}</Explorer
		>
	{:else if index && cabinet}
		<Cabinet
			bind:this={shelf}
			{files}
			{index}
			{cabinet}
			{open}
			path={below}
			{loose}
			{drawer}
			{contents}
			{entries}
			failed={!!now?.error}
			{canEdit}
			{narrow}
			{space}
			{title}
			{crumbs}
			onlist={() => files.go(folderHref(at, true))}
			onswitch={switchCabinet}
		/>
	{:else}
		<Panel
			{files}
			{title}
			{crumbs}
			{entries}
			locked={now?.locked}
			failed={!!now?.error}
			addTo={canEdit ? { to: at } : null}
			{narrow}
			{space}
			canList={false}>{@render asking()}</Panel
		>
	{/if}
	<Actions {files} {targets} />
</div>

<style lang="scss">
	.cabinet {
		position: relative;
		height: 100vh;
		height: 100dvh;
		min-height: 620px;
		display: flex;
		overflow: hidden;
		background: #0d0b09;
		color: #ded8cb;
		font-family: Geist, system-ui, sans-serif;
		font-size: 13px;
		line-height: normal;
		-webkit-font-smoothing: antialiased;
		@media (max-width: 759px) {
			min-height: 0;
			/* until the page has started it may still hold the layout for a wide window */
			> :global(.xp),
			> :global(main) {
				display: none;
			}
		}
	}
	.goIn {
		> :global(main) {
			animation: cab-in 340ms cubic-bezier(0.2, 0.85, 0.25, 1) both;
		}
		> :global(aside) {
			animation: cab-fold 260ms ease-out;
		}
	}
	.goOut > :global(.xp) {
		animation: cab-unfold 260ms ease-out;
	}
	@keyframes -global-cab-in {
		from {
			opacity: 0;
			transform: translateX(48px);
		}
	}
	@keyframes -global-cab-fold {
		from {
			opacity: 0;
			transform: translateX(24px);
		}
	}
	@keyframes -global-cab-unfold {
		from {
			opacity: 0;
			transform: translateX(-24px);
		}
	}
</style>
