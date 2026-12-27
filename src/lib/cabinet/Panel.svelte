<script lang="ts" module>
	import type { Bay, Entry, Folder } from './model';

	export interface Crumb {
		name: string;
		href: string;
		icon: string;
		/** Instead of following the link. */
		go?: () => void;
	}

	/** The cabinet beside the panel, when the panel lists its drawers. */
	export interface Drawers {
		bays: Bay[];
		folders: Folder[];
		active: number;
		selected: string | null;
		hovered: string | null;
		canEdit: boolean;
		path: string;
		onhover: (key: string | null) => void;
		onpick: (f: Folder) => void;
		onopen: (f: Folder) => void;
		/** A drawer heading was clicked. */
		ondrawer: (d: number) => void;
		/** The list was scrolled to a drawer. */
		onscrollto: (d: number) => void;
		/** A letter was clicked; the folder it lands on. */
		onjump: (f: Folder) => void;
	}
</script>

<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import { formatBytes, formatModified } from '../../routes/cloud/files/format';
	import { uploads } from '../../routes/cloud/files/upload.svelte';
	import { itemOf, type Files, type Item } from './files.svelte';
	import Icon from './Icon.svelte';
	import { ICONS, iconOf } from './icons';
	import { cabinetFor, inside, inWords, kindOf, nameOf, UNFILED, whereIs } from './model';
	import NameInput from './NameInput.svelte';
	import Popup from './Popup.svelte';
	import UploadLine from './UploadLine.svelte';

	let {
		files,
		title,
		crumbs,
		entries,
		locked = [],
		failed,
		drawers = null,
		addTo,
		narrow,
		space,
		canList,
		onlist,
		onswitch,
		children
	}: {
		files: Files;
		title: string;
		/** The way up, nearest folder last. Empty at the top. */
		crumbs: Crumb[];
		/** What is in the folder, null while it is on its way. */
		entries: Entry[] | null;
		/** Folders next to them that this person may not open. */
		locked?: string[];
		failed: boolean;
		drawers?: Drawers | null;
		/** Where new things go; null where nothing may be added. */
		addTo: { to: string; drawer?: string; root?: string } | null;
		narrow: boolean;
		space: { used: number; free: number; total: number } | null;
		/** Offer the full list. */
		canList: boolean;
		onlist?: () => void;
		/** Given in a cabinet: choose another one. */
		onswitch?: () => void;
		/** Below the list. */
		children?: Snippet;
	} = $props();

	let list: HTMLElement;
	// a scroll we started ourselves stays muted until it has fully come to rest
	let holdUntil = 0;

	const q = $derived(files.query.trim().toLowerCase());
	const picking = $derived(files.selecting);
	const { at } = $derived(files.view);
	const letterOf = (f: Folder) => {
		const c = f.name.charAt(0).toUpperCase();
		return /[A-Z]/.test(c) ? c : '#';
	};

	interface Row {
		key: string;
		item: Item | null;
		name: string;
		icon: string;
		mark: string;
		gap: number;
		part: string;
		/** Below the name: always, or only on a phone. */
		where: string;
		facts: string;
		side: string;
		folder: Folder | null;
	}
	interface Group {
		key: string;
		name: string;
		rows: Row[];
		count: string;
		/** Drawer it stands for. */
		d: number | null;
		lit: boolean;
		item: Item | null;
	}

	const words = (e: Entry) => {
		if (e.type === 'file') return `${kindOf(e)}, ${formatBytes(e.size)}`;
		const held = files.held.get(e.filename);
		return held ? inWords(held, !!cabinetFor(e.filename)) : '';
	};
	const entryRow = (e: Entry, where = ''): Row => ({
		key: e.filename,
		item: itemOf(e),
		name: e.basename,
		icon: iconOf(kindOf(e)),
		mark: '',
		gap: 0,
		part: '',
		where,
		facts: [words(e), formatModified(e.lastmod)].filter(Boolean).join(', '),
		side: e.type === 'file' ? formatBytes(e.size) : formatModified(e.lastmod),
		folder: null
	});
	const section = (name: string, rows: Row[]): Group => ({
		key: name,
		name,
		rows,
		count: String(rows.length),
		d: null,
		lit: false,
		item: null
	});

	const groups = $derived.by((): Group[] => {
		if (q) {
			const found = files.found?.entries ?? [];
			if (drawers) {
				// by drawer, as the cabinet itself is
				const by = Map.groupBy(found, (e) => {
					const below = e.filename.slice(at.length + 1).split('/');
					if (below.length > 1) return below[0];
					return e.type === 'directory' ? 'Drawers' : UNFILED;
				});
				return [...by]
					.sort(([a], [b]) => a.localeCompare(b))
					.map(([name, all]) =>
						section(
							name,
							all.map((e) => entryRow(e, whereIs(e.filename)))
						)
					);
			}
			return split(found, true);
		}
		if (!drawers) return split(entries ?? [], false);
		const { bays, folders, active, path, canEdit } = drawers;
		const shown = bays[Math.min(active, bays.length - 1)];
		return bays.flatMap((bay, d) => {
			if (bay.part > 1) return [];
			const all = folders.filter((f) => f.group === bay.group);
			return {
				key: `d${d}`,
				name: bay.label,
				count: String(all.length),
				d,
				lit: shown?.group === bay.group,
				item: bay.unfiled
					? null
					: { path: inside(path, bay.label), directory: true, edit: canEdit },
				rows: all.map((f, i): Row => {
					const before = all[i - 1];
					const same = before?.bay === f.bay;
					const isNew = !same || letterOf(before) !== letterOf(f);
					const b = bays[f.bay];
					return {
						key: f.key,
						item: f.loose
							? null
							: {
									path: [path, ...f.path].join('/'),
									directory: true,
									edit: canEdit,
									lastmod: f.modified
								},
						name: f.name,
						icon: '',
						mark: isNew ? letterOf(f) : '',
						gap: isNew && same ? 7 : 0,
						part: b.of > 1 && !same ? `Drawer ${b.part} of ${b.of}` : '',
						where: '',
						facts: '',
						side: formatModified(f.modified),
						folder: f
					};
				})
			};
		});
	});

	function split(all: Entry[], located: boolean): Group[] {
		const row = (e: Entry) => entryRow(e, located ? whereIs(e.filename) : '');
		const dirs = all.filter((e) => e.type === 'directory');
		const papers = all.filter((e) => e.type === 'file');
		return [
			section(at === '/cloud' && !located ? 'Cabinets' : 'Folders', dirs.map(row)),
			section('Files', papers.map(row))
		].filter((g) => g.rows.length);
	}

	// a search only looks where this person may
	const barred = $derived(q ? [] : locked);
	const total = $derived(groups.reduce((n, g) => n + g.rows.length, barred.length));
	const waiting = $derived(
		q ? !files.found && !files.searchFailed : !drawers && !entries && !failed
	);
	const counter = $derived(
		waiting
			? q
				? 'Searching'
				: 'Loading'
			: q && !files.found?.whole
				? `First ${total}`
				: `${total}`
	);
	const rail = $derived(
		drawers && !q && !picking
			? [...new Set(drawers.folders.filter((f) => f.bay === drawers.active).map(letterOf))]
			: []
	);
	const heading = $derived(
		picking ? (files.picked.length ? `${files.picked.length} selected` : 'Select items') : title
	);

	/** The row or heading a new name is typed in. */
	const editing = $derived(files.edit && 'item' in files.edit ? files.edit.item.path : null);
	const drafting = $derived(files.edit && 'parent' in files.edit ? files.edit.parent : null);

	// long paths fold the middle into a menu
	const shortened = $derived(
		crumbs.length > 3 ? [crumbs[0], null, crumbs[crumbs.length - 1]] : crumbs
	);
	const follow = (c: Crumb) => {
		files.sheet = null;
		if (c.go) c.go();
		else files.go(c.href);
	};

	function click(r: Row) {
		if (r.folder) return drawers!.onpick(r.folder);
		if (!r.item) return;
		if (picking) files.toggle(r.item);
		else if (r.item.directory) files.open(r.item);
		// a thumb gets the choice; a pointer has the menu beside it
		else if (narrow) files.sheet = { kind: 'menu', items: [r.item] };
		else files.open(r.item);
	}

	// --- scrolling ---
	export function hold(ms = 700) {
		holdUntil = Date.now() + ms;
	}
	const range = () => list.scrollHeight - list.clientHeight;
	/** Scroll position that puts the reading line (see onscroll) on `top`. */
	const lineTo = (top: number) => top / (1 + list.clientHeight / Math.max(1, range()));
	const rowOf = (key: string) => list.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`);

	/** Bring a folder's row into view without letting the scroll change drawers. */
	export function reveal(key: string, now = false) {
		const row = rowOf(key);
		if (!row) return;
		hold(900);
		const top = row.offsetTop;
		if (top >= list.scrollTop + 60 && top <= list.scrollTop + list.clientHeight - 60) return;
		list.scrollTo({ top: lineTo(top), behavior: now ? 'auto' : 'smooth' });
	}

	export function showDrawer(d: number, now = false) {
		if (q) return;
		const rows = list.querySelectorAll<HTMLElement>(`[data-key][data-d="${d}"]`);
		const row = rows.length
			? rows[Math.min(7, rows.length >> 1)]
			: list.querySelector<HTMLElement>(`.hd[data-d="${d}"]`)?.parentElement;
		if (range() <= 0 || !row) return;
		hold(900);
		list.scrollTo({ top: lineTo(row.offsetTop), behavior: now ? 'auto' : 'smooth' });
	}

	// Reading line: slides from the top of the list to the bottom as you scroll, so the first and
	// last folders both get their drawer opened.
	let rootTop = 0;
	function onscroll() {
		if (!drawers || q) return;
		rootTop = list.scrollTop;
		if (Date.now() < holdUntil) {
			holdUntil = Math.max(holdUntil, Date.now() + 450);
			return;
		}
		if (range() <= 0) return;
		const line = list.scrollTop + (list.scrollTop / range()) * list.clientHeight;
		let d = 0;
		for (const el of list.querySelectorAll<HTMLElement>('[data-d]')) {
			const box = el.classList.contains('hd') ? el.parentElement! : el;
			if (box.offsetTop > line) break;
			d = Number(el.dataset.d);
		}
		if (d !== drawers.active) drawers.onscrollto(d);
	}

	function jump(letter: string) {
		const f = drawers?.folders.find((x) => x.bay === drawers.active && letterOf(x) === letter);
		if (!f) return;
		hold(900);
		const row = rowOf(f.key);
		if (row) list.scrollTo({ top: row.offsetTop - 40, behavior: 'smooth' });
		drawers!.onjump(f);
	}

	// Another folder slides in from the side it is on, and the cabinet's list is found where it was.
	let was = untrack(() => at);
	let slide = $state('');
	$effect.pre(() => {
		const now = at;
		untrack(() => {
			if (now === was) return;
			const deeper = `${now}/`.startsWith(`${was}/`);
			// two names for each way, so that the same way twice plays twice
			slide = `${deeper ? 'in' : 'out'}${slide.endsWith('0') ? 1 : 0}`;
			was = now;
			hold();
			const top = drawers ? rootTop : 0;
			tick().then(() => {
				list.scrollTop = top;
				if (drawers?.selected) reveal(drawers.selected, true);
			});
		});
	});

	const clock = (t: number) =>
		new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
	const bar = $derived([
		...(files.picked.every((i) => i.edit)
			? [
					{
						name: 'Rename',
						icon: ICONS.pen,
						off: files.picked.length !== 1,
						go: () => files.startRename(files.picked[0])
					},
					{ name: 'Move', icon: ICONS.move, go: () => files.tools.move(files.picked) }
				]
			: []),
		{
			name: 'Download',
			icon: ICONS.down,
			go: () => files.tools.download(files.picked.map((i) => i.path))
		},
		...(files.picked.every((i) => i.edit)
			? [
					{
						name: 'Delete',
						icon: ICONS.bin,
						warn: true,
						go: () => (files.sheet = { kind: 'delete', items: files.picked })
					}
				]
			: [])
	]);
</script>

{#snippet dots(label: string, go: () => void)}
	<button type="button" class="dots" aria-label={label} onclick={go}>
		<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"
			><circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle
				cx="13"
				cy="8"
				r="1.25"
			/></svg
		>
	</button>
{/snippet}

{#snippet nameForm()}
	<div class="edit">
		<NameInput {files} />
		<div>
			<span class="problem" role="status">{files.edit?.problem}</span>
			<button type="button" class="txt" onclick={() => (files.edit = null)}>Cancel</button>
			<button
				type="button"
				class="txt gold"
				disabled={files.edit?.busy}
				onclick={() => files.save()}>Save</button
			>
		</div>
	</div>
{/snippet}

<aside aria-label="Files" class="panel fx" class:picking>
	<div class="all" inert={!!files.sheet}>
		<header>
			<nav aria-label="Path" class="crumbs">
				{#if crumbs.length}
					{@const up = crumbs[crumbs.length - 1]}
					<button
						type="button"
						class="crumb up"
						aria-label="Back to {up.name}"
						onclick={() => follow(up)}><Icon d={ICONS.back} width={1.5} /></button
					>
				{/if}
				{#each shortened as c, i (i)}
					{#if i}<span aria-hidden="true">/</span>{/if}
					{#if c}
						<a
							class="crumb"
							href={c.href}
							aria-label="Back to {c.name}"
							onclick={(e) => {
								if (e.ctrlKey || e.metaKey || e.shiftKey) return;
								e.preventDefault();
								follow(c);
							}}><span class="cut">{c.name}</span></a
						>
					{:else}
						<button
							type="button"
							class="crumb"
							aria-label="Show the whole path"
							onclick={() =>
								(files.sheet = {
									kind: 'places',
									title,
									sub: at,
									places: crumbs.map((x) => ({ ...x, go: () => follow(x) }))
								})}>…</button
						>
					{/if}
				{/each}
			</nav>
			<div class="top">
				<h1>
					{#if onswitch && !picking}
						<button
							type="button"
							class="switch"
							aria-label="Switch cabinet, now {title}"
							onclick={onswitch}
							><span class="cut">{title}</span>
							<Icon d={ICONS.chevron} size={14} width={1.5} /></button
						>
					{:else}
						<span class="cut" role={picking ? 'status' : undefined} title={heading}>{heading}</span>
					{/if}
				</h1>
				<button
					type="button"
					class="txt"
					aria-pressed={picking}
					onclick={() => (picking ? files.stopSelecting() : (files.selecting = true))}
					>{picking ? 'Done' : 'Select'}</button
				>
				{#if canList}
					<button
						type="button"
						class="act wide"
						aria-label="Show as a full list"
						title="Show as a full list"
						onclick={onlist}><Icon d={ICONS.expand} size={18} width={1.3} /></button
					>
				{/if}
				{#if addTo && !picking}
					<button
						type="button"
						class="act"
						aria-label="Add to {nameOf(addTo.to)}"
						title="Add to {nameOf(addTo.to)}"
						onclick={() => (files.sheet = { kind: 'add', ...addTo })}
						><Icon d={ICONS.plus} size={18} width={1.4} /></button
					>
				{/if}
			</div>
			<label class="find">
				<input
					type="text"
					bind:value={files.query}
					placeholder="Find in {title}"
					aria-label="Find in {title}"
					autocomplete="off"
					spellcheck="false"
				/>
				{#if files.query}
					<button type="button" class="txt" onclick={() => (files.query = '')}>Clear</button>
				{/if}
				<span class="count" role="status">{counter}</span>
			</label>
		</header>

		<div class="body">
			<div class="list scroll" bind:this={list} {onscroll}>
				<div class={slide}>
					{#if drafting === at}
						<div class="line draft">{@render nameForm()}</div>
					{/if}
					{#each groups as g (g.key)}
						{@const ticked = picking && !!g.item && files.paths.has(g.item.path)}
						{@const all = g.rows.flatMap((r) => r.item ?? [])}
						<section
							aria-label={g.d === null ? g.name : `Drawer ${g.name}`}
							class:inside={g.d === null && at !== '/cloud'}
						>
							{#if g.item && editing === g.item.path}
								<div class="line">{@render nameForm()}</div>
							{:else}
								<div class="hd" class:lit={g.lit || ticked} class:plain={g.d === null} data-d={g.d}>
									{#if g.d === null}
										<h2 class="cut">{g.name}</h2>
									{:else}
										<button
											type="button"
											class="head"
											aria-pressed={picking && g.item ? ticked : undefined}
											title={g.name}
											onclick={() => drawers!.ondrawer(g.d!)}
											><span class="cut">{ticked ? '✓ ' : ''}{g.name}</span></button
										>
									{/if}
									{#if picking && all.length}
										{@const on = all.every((i) => files.paths.has(i.path))}
										<button
											type="button"
											class="txt"
											aria-label="{on ? 'Unselect' : 'Select'} all in {g.name}"
											onclick={() => files.toggleAll(all)}>{on ? 'None' : 'All'}</button
										>
									{/if}
									<span class="n">{g.count}</span>
									{#if g.item && !picking}
										{@render dots(
											`More for drawer ${g.name}`,
											() => (files.sheet = { kind: 'menu', items: [g.item!], drawer: true })
										)}
									{/if}
								</div>
							{/if}
							{#if drafting && g.item?.path === drafting}
								<div class="line draft">{@render nameForm()}</div>
							{/if}
							{#if g.d !== null && !g.rows.length}<p class="empty">Empty drawer</p>{/if}
							{#each g.rows as r (r.key)}
								{@const f = r.folder}
								{@const on = !!f && f.key === drawers?.selected && !picking}
								{@const picked = picking && !!r.item && files.paths.has(r.item.path)}
								{#if r.part}
									<div class="part"><span>{r.part}</span><span></span></div>
								{/if}
								<div
									class="line"
									class:on
									class:picked
									data-key={r.key}
									data-d={f?.bay}
									style:margin-top="{narrow ? 0 : r.gap}px"
								>
									{#if r.item && editing === r.item.path}
										{@render nameForm()}
									{:else}
										<div class="cells">
											<svelte:element
												this={r.item && !r.item.directory ? 'a' : 'button'}
												type={r.item && !r.item.directory ? undefined : 'button'}
												href={r.item && !r.item.directory ? files.fileHref(r.item.path) : undefined}
												target={r.item && !r.item.directory ? '_blank' : undefined}
												rel={r.item && !r.item.directory ? 'noopener' : undefined}
												data-sveltekit-preload-data="off"
												role={picking && r.item && !r.item.directory ? 'button' : undefined}
												class="row"
												class:bright={on || (!!f && f.key === drawers?.hovered)}
												class:dim={!!f && f.bay !== drawers?.active}
												aria-pressed={picking && r.item ? picked : undefined}
												title={r.name}
												onmouseenter={f ? () => drawers?.onhover(f.key) : undefined}
												onmouseleave={f ? () => drawers?.onhover(null) : undefined}
												onfocus={f ? () => drawers?.onhover(f.key) : undefined}
												onblur={f ? () => drawers?.onhover(null) : undefined}
												onclick={(e: MouseEvent) => {
													// a file is a link, so it can also be opened the browser's ways
													if (!picking && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
													e.preventDefault();
													if (picking || e.detail < 2) click(r);
												}}
											>
												<span class="lead" aria-hidden="true">
													{#if picking && r.item}
														<span class="tick"><Icon d={ICONS.tick} size={12} width={2.2} /></span>
													{:else if r.icon}<Icon d={r.icon} width={1.15} />{:else}{r.mark}{/if}
												</span>
												<span class="text">
													<span class="cut">{r.name}</span>
													{#if r.where}<span class="cut under">{r.where}</span
														>{:else if r.facts}<span class="cut under thumb">{r.facts}</span>{/if}
												</span>
												<span class="side" class:pointer={!f}>{r.side}</span>
											</svelte:element>
											{#if picking && (f || r.item?.directory)}
												<!-- the row itself ticks, so this is the way in to tick things inside -->
												<button
													type="button"
													class="dots into"
													aria-label="Open {r.name}"
													title="Open {r.name}"
													onclick={() => (f ? drawers!.onopen(f) : files.open(r.item!))}
													><Icon d={ICONS.forward} width={1.5} /></button
												>
											{:else if r.item && !picking}
												{@render dots(
													`More for ${r.name}`,
													() => (files.sheet = { kind: 'menu', items: [r.item!] })
												)}
											{/if}
										</div>
										{#if on && f}
											<div class="peek">
												<span class="cut under"
													>{inWords({ folders: f.folders.length, files: f.files })}</span
												>
												<button type="button" class="txt gold" onclick={() => drawers!.onopen(f)}
													>Open</button
												>
											</div>
										{/if}
									{/if}
								</div>
							{/each}
						</section>
					{/each}
					{#if barred.length}
						<section aria-label="No access">
							<div class="hd plain">
								<h2 class="cut">No access</h2>
								<span class="n">{barred.length}</span>
							</div>
							{#each barred as name (name)}
								<div class="line">
									<div class="cells">
										<div class="row locked" title={name}>
											<span class="lead" aria-hidden="true"
												><Icon d={ICONS.cabinet} width={1.15} /></span
											>
											<span class="text"><span class="cut">{name}</span></span>
										</div>
									</div>
								</div>
							{/each}
						</section>
					{/if}
					{#if waiting}
						<div aria-hidden="true">
							{#each [62, 44, 71, 38, 55, 48] as w (w)}
								<div class="ghost"><span style:width="{w}%"></span></div>
							{/each}
						</div>
					{:else if q && files.searchFailed}
						<div class="blank"><p>The search did not work. Try again.</p></div>
					{:else if q && !total}
						<div class="blank">
							<p>
								{files.found?.whole
									? `Nothing under ${title} is called “${files.query.trim()}”.`
									: `Nothing called “${files.query.trim()}” so far. Not every folder could be searched.`}
							</p>
						</div>
					{:else if failed && !drawers}
						<div class="blank">
							<p>This folder could not be fetched.</p>
							<button type="button" class="txt gold" onclick={() => files.reconnect()}
								>Try again</button
							>
						</div>
					{:else if !q && !total && !drafting && !(drawers && drawers.bays.length)}
						<div class="blank">
							<p>Nothing in here yet.</p>
							{#if addTo}
								<button
									type="button"
									class="txt gold"
									onclick={() => files.tools.upload(addTo.to, false)}>Upload files</button
								>
								<button type="button" class="txt gold" onclick={() => files.startCreate(addTo.to)}
									>New folder</button
								>
							{/if}
						</div>
					{/if}
					{#if children}<div class="more">{@render children()}</div>{/if}
				</div>
			</div>
			{#if rail.length > 6}
				<nav class="rail" aria-label="Jump to letter">
					{#each rail as letter (letter)}
						<button type="button" aria-label="Jump to {letter}" onclick={() => jump(letter)}
							>{letter}</button
						>
					{/each}
				</nav>
			{/if}
		</div>

		<footer>
			{#if files.offline}
				<div class="note" role="status">
					<span>Offline. List from {clock(files.loadedAt)}</span>
					<button type="button" class="txt gold" onclick={() => files.reconnect()}>Try again</button
					>
				</div>
			{:else if files.note && (!picking || files.note.bad)}
				<div class="note" class:problem={files.note.bad} role={files.note.bad ? 'alert' : 'status'}>
					<span>{files.note.text}</span>
					{#if files.note.bad}
						<button type="button" class="txt" onclick={() => (files.note = null)}>Dismiss</button>
					{/if}
				</div>
			{/if}
			{#if picking}
				<div class="tools" role="toolbar" aria-label="Selection" style:--n={bar.length}>
					{#each bar as b (b.name)}
						<button
							type="button"
							class:warn={b.warn}
							disabled={!files.picked.length || b.off}
							onclick={b.go}><Icon d={b.icon} size={18} />{b.name}</button
						>
					{/each}
				</div>
			{:else if uploads.files.length}
				<UploadLine />
			{:else if !files.note && !files.offline && space}
				<div class="space">
					<div aria-hidden="true">
						<div style:width="{(100 * space.used) / space.total}%"></div>
					</div>
					<span>{formatBytes(space.used)} used</span><span>{formatBytes(space.free)} free</span>
				</div>
			{/if}
		</footer>
	</div>
	<Popup {files} bottom />
</aside>

<style lang="scss">
	@mixin touch {
		@media (max-width: 759px) {
			@content;
		}
	}
	@mixin pointer {
		@media (min-width: 760px) {
			@content;
		}
	}

	aside {
		position: relative;
		flex: 1 1 300px;
		min-width: 0;
		height: 100%;
		box-sizing: border-box;
		overflow: hidden;
		background: #12100e;
	}
	.all {
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	header {
		padding: 12px 12px 0 24px;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 2px;
		min-height: 40px;
	}
	h1 {
		flex: 1;
		min-width: 0;
		margin: 0;
		font-size: 22px;
		line-height: 28px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: #f3eee3;
	}
	.switch {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		max-width: 100%;
		height: 40px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		cursor: pointer;
	}
	.wide {
		@include touch {
			display: none !important;
		}
	}
	.find {
		margin: 6px 12px 6px 0;
	}
	.count {
		font-size: 12px;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.body {
		flex: 1;
		min-height: 0;
		display: flex;
	}
	.list {
		position: relative;
		flex: 1;
		min-width: 0;
		padding: 4px 0 28px;
		/* the heading stays on top, so a row brought into view has to clear it */
		scroll-padding: 48px 0 8px;
	}
	section {
		padding-bottom: 12px;
	}
	.hd {
		position: sticky;
		top: -4px;
		z-index: 2;
		display: flex;
		align-items: center;
		min-height: 34px;
		padding: 0 14px 0 24px;
		background: #12100e;
		color: #c9c1b2;
		font-weight: 600;
		&.lit {
			color: #e3c78d;
			@include touch {
				color: #c9c1b2;
			}
		}
		&.plain {
			color: #8c867b;
		}
		h2 {
			flex: 1;
			margin: 0;
			font-size: 13px;
			font-weight: 600;
			@include touch {
				font-size: 14px;
			}
		}
		@include touch {
			min-height: 44px;
			padding-right: 12px;
		}
	}
	.head {
		flex: 1;
		display: flex;
		align-items: center;
		min-width: 0;
		height: 34px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 13px;
		text-align: left;
		cursor: pointer;
		&:hover {
			color: #fffaf0;
		}
		@include touch {
			height: 44px;
			font-size: 14px;
		}
	}
	.n,
	.side {
		flex: none;
		padding-left: 12px;
		font-size: 12px;
		font-weight: 400;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
	}
	.n {
		padding-right: 10px;
		@include touch {
			padding-right: 2px;
		}
	}
	.plain .n,
	.picking .n {
		@include touch {
			padding-right: 12px;
		}
	}

	.line {
		position: relative;
		margin: 0 12px;
		border-radius: 8px;
		&.on {
			@include pointer {
				background: rgba(243, 238, 227, 0.055);
				.text > .cut:first-child {
					font-weight: 600;
				}
			}
		}
		&.picked {
			background: rgba(217, 184, 119, 0.1);
		}
	}
	.cells {
		display: flex;
		align-items: center;
	}
	.row {
		display: flex;
		align-items: center;
		flex: 1;
		min-width: 0;
		min-height: 30px;
		box-sizing: border-box;
		padding: 0 12px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: #ded8cb;
		font: inherit;
		font-size: 14px;
		line-height: 19px;
		text-align: left;
		text-decoration: none;
		cursor: pointer;
		transition: color 160ms;
		@include pointer {
			&.dim {
				color: #938c80;
			}
			&.bright {
				color: #fffaf0;
			}
		}
		&:hover {
			color: #fffaf0;
		}
		@include touch {
			min-height: 46px;
			padding-right: 0;
			font-size: 16px;
			line-height: 21px;
		}
	}
	.locked,
	.locked:hover {
		color: #8c867b;
		cursor: default;
		.lead {
			color: #6b655b;
		}
	}
	.inside .row {
		@include touch {
			min-height: 56px;
		}
	}
	.text {
		flex: 1;
		min-width: 0;
	}
	.thumb {
		@include pointer {
			display: none;
		}
	}
	/* on a phone the line below the name says it */
	.pointer {
		@include touch {
			display: none;
		}
	}
	.lead {
		flex: 0 0 24px;
		display: flex;
		font-size: 11px;
		color: #a88f5f;
		.tick {
			margin-left: -4px;
			@include touch {
				width: 22px;
				height: 22px;
				margin-left: -6px;
			}
		}
	}
	/* with a pointer, the menu takes the place of the date */
	@include pointer {
		.dots {
			display: none;
		}
		.line:hover .dots,
		.line:focus-within .dots,
		.hd:hover .dots,
		.hd:focus-within .dots {
			display: flex;
		}
		.line:hover .cells:has(.dots) .side,
		.line:focus-within .cells:has(.dots) .side,
		.hd:has(.dots):hover .n,
		.hd:has(.dots):focus-within .n {
			display: none;
		}
	}
	.picking .side {
		@include touch {
			padding-right: 4px;
		}
	}
	.peek {
		display: flex;
		align-items: center;
		padding: 0 2px 4px 36px;
		.under {
			flex: 1;
		}
		@include touch {
			display: none;
		}
	}
	.edit {
		padding: 4px 12px 8px 26px;
		div {
			display: flex;
			align-items: center;
			min-height: 36px;
			font-size: 12px;
			span {
				flex: 1;
			}
		}
	}
	.part {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 24px 4px 48px;
		font-size: 11px;
		color: #8c867b;
		span:last-child {
			flex: 1;
			height: 1px;
			background: #2a2620;
		}
		@include touch {
			display: none;
		}
	}
	.empty {
		margin: 2px 24px 6px;
		color: #8c867b;
	}
	.blank {
		padding: 20px 24px 0;
	}
	.more {
		padding: 0 24px;
	}

	.rail {
		flex: 0 0 26px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-bottom: 12px;
		button {
			display: block;
			flex: 0 1 17px;
			min-height: 11px;
			width: 22px;
			padding: 0;
			border: 0;
			background: none;
			color: #d9b877;
			font: inherit;
			font-size: 10px;
			line-height: 1;
			cursor: pointer;
			transition: color 160ms;
			&:hover {
				color: #fffaf0;
			}
		}
	}

	footer {
		border-top: 1px solid #231f1a;
	}
	.note {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0 14px 4px 24px;
		color: #ded8cb;
		overflow-wrap: anywhere;
		&.problem {
			color: #e39a83;
		}
		span {
			flex: 1;
			min-width: 0;
		}
	}
	.tools {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		padding: 4px 12px 8px;
		button {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 4px;
			min-height: 54px;
			padding: 0;
			border: 0;
			border-radius: 8px;
			background: none;
			color: #f3eee3;
			font: inherit;
			font-size: 12px;
			font-weight: 500;
			cursor: pointer;
			&:hover:not(:disabled) {
				background: rgba(243, 238, 227, 0.06);
			}
			&.warn {
				color: #e58a70;
			}
			&:disabled {
				color: #6b655a;
				cursor: default;
			}
			@include touch {
				min-height: 58px;
				font-size: 13px;
			}
		}
	}
	.space {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 12px;
		padding: 10px 24px 16px;
		font-size: 12px;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
		> div {
			flex: 0 0 100%;
			height: 2px;
			margin-bottom: 9px;
			background: #2a2620;
			div {
				height: 2px;
				background: #8c7a55;
			}
		}
	}

	.in0 {
		animation: in0 200ms ease-out;
	}
	.in1 {
		animation: in1 200ms ease-out;
	}
	.out0 {
		animation: out0 200ms ease-out;
	}
	.out1 {
		animation: out1 200ms ease-out;
	}
	@each $n in (0, 1) {
		@keyframes in#{$n} {
			from {
				transform: translateX(12px);
				opacity: 0.2;
			}
		}
		@keyframes out#{$n} {
			from {
				transform: translateX(-12px);
				opacity: 0.2;
			}
		}
	}
</style>
