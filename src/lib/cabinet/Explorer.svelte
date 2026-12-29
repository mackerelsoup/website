<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import {
		formatBytes,
		formatModified,
		isImage,
		neighborImages
	} from '../../routes/cloud/files/format';
	import { uploads } from '../../routes/cloud/files/upload.svelte';
	import HelpOverlay from './HelpOverlay.svelte';
	import { itemOf, type Files, type Spot } from './files.svelte';
	import Icon from './Icon.svelte';
	import { ICONS, iconOf } from './icons';
	import {
		cabinetFor,
		hash,
		inWords,
		isRootFolder,
		kindOf,
		nameOf,
		parentOf,
		sortEntries,
		whereIs,
		type Entry,
		type SortBy
	} from './model';
	import NameInput from './NameInput.svelte';
	import type { Crumb } from './Panel.svelte';
	import Popup, { actionsFor } from './Popup.svelte';
	import UploadLine from './UploadLine.svelte';

	let {
		files,
		title,
		crumbs,
		entries,
		locked = [],
		failed,
		canAdd,
		cabinetHref,
		space,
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
		canAdd: boolean;
		/** The same folder in its cabinet, if it has one. */
		cabinetHref: string | null;
		space: { used: number; free: number; total: number } | null;
		/** Below the title. */
		children?: Snippet;
	} = $props();

	const COLUMNS: [SortBy, string][] = [
		['name', 'Name'],
		['kind', 'Kind'],
		['size', 'Size'],
		['date', 'Changed']
	];

	let by = $state<SortBy>('name');
	let down = $state(false);
	let help = $state(false);
	let root: HTMLElement;
	let body: HTMLElement;
	let finder: HTMLInputElement;

	const { at } = $derived(files.view);
	const q = $derived(files.query.trim());
	const shown = $derived(q ? (files.found?.entries ?? null) : entries);
	const rows = $derived(shown ? sortEntries(shown, by, down, files.held) : []);
	// a search only looks where this person may
	const barred = $derived(q ? [] : locked);
	const total = $derived(rows.length + barred.length);
	const waiting = $derived(!shown && !(q ? files.searchFailed : failed));
	const picked = $derived(files.picked);
	const multi = $derived(files.selecting || picked.length > 1);
	const editing = $derived(files.edit && 'item' in files.edit ? files.edit.item.path : null);
	const drafting = $derived(files.edit && 'parent' in files.edit);

	const counter = $derived.by(() => {
		if (waiting) return q ? 'Searching' : 'Loading';
		if (picked.length) {
			const here = rows.filter((r) => files.paths.has(r.filename)).length;
			// ticks can come from other folders too
			return here === picked.length
				? `${here} of ${total} selected`
				: `${picked.length} selected, ${picked.length - here} elsewhere`;
		}
		if (q) return files.found?.whole ? `${rows.length} found` : `First ${rows.length} found`;
		return `${total} ${total === 1 ? 'item' : 'items'}`;
	});

	const sizeOf = (e: Entry) => {
		if (e.type === 'file') return formatBytes(e.size);
		const held = files.held.get(e.filename);
		return held ? inWords(held, !!cabinetFor(e.filename)) : '';
	};

	function sort(to: SortBy) {
		// the newest and the largest are what people look for
		down = by === to ? !down : to === 'date' || to === 'size';
		by = to;
	}

	// --- selecting: like any file manager, with ticks for more than one ---
	/** Row the arrow keys start from, and the one a range starts from. */
	let cursor = $state<string | null>(null);
	let anchor: string | null = null;
	const cursorAt = $derived(
		Math.max(
			0,
			rows.findIndex((r) => r.filename === (cursor ?? picked[0]?.path))
		)
	);

	function choose(e: Entry, { range = false, add = false } = {}) {
		const item = itemOf(e);
		cursor = item.path;
		const from = range ? rows.findIndex((r) => r.filename === anchor) : -1;
		if (from >= 0) {
			const to = rows.indexOf(e);
			files.selecting = true;
			files.picked = rows.slice(Math.min(from, to), Math.max(from, to) + 1).map(itemOf);
			return;
		}
		anchor = item.path;
		if (add) {
			files.selecting = true;
			files.toggle(item);
			if (!files.picked.length) files.selecting = false;
		} else {
			files.selecting = false;
			files.picked = [item];
		}
	}

	async function step(by: number, range: boolean) {
		if (!rows.length) return;
		const none = !picked.length && !cursor;
		const e = rows[none ? 0 : Math.max(0, Math.min(rows.length - 1, cursorAt + by))];
		if (range && !anchor) anchor = rows[cursorAt].filename;
		choose(e, { range });
		await tick();
		const row = body.querySelector<HTMLElement>(`[data-key="${CSS.escape(e.filename)}"]`);
		row?.querySelector<HTMLElement>('.nm')?.focus({ preventScroll: true });
		row?.scrollIntoView({ block: 'nearest' });
	}

	function menu(e: MouseEvent, entry: Entry) {
		e.preventDefault();
		e.stopPropagation();
		if (!files.paths.has(entry.filename)) choose(entry);
		const el = e.currentTarget as HTMLElement;
		const box = el.getBoundingClientRect();
		// from the keyboard there is no pointer to open it at
		const spot: Spot =
			e.clientX || e.clientY
				? { x: e.clientX, y: e.clientY }
				: { x: Math.min(box.left + 40, box.right), y: Math.min(box.bottom, box.top + 40) };
		files.sheet = { kind: 'menu', items: files.picked, spot };
	}

	// --- details ---
	const wide = new MediaQuery('min-width: 1000px', true);
	const one = $derived(picked.length === 1 ? picked[0] : null);
	const acts = $derived(actionsFor(files, picked));
	let broken = $state<string | null>(null); // an image that would not load
	const photo = $derived(
		one && !one.directory && isImage(one.path) && broken !== one.path
			? files.fileHref(one.path)
			: ''
	);
	/** Preview: nothing for cabinets and for the top, an envelope for folders, paper for files. */
	const preview = $derived.by(() => {
		if (picked.length > 1) return 'many';
		if (one) return !one.directory ? 'paper' : isRootFolder(one.path) ? '' : 'env';
		return parentOf(at) === '/' || isRootFolder(at) ? '' : 'env';
	});
	const heading = $derived(
		picked.length > 1 ? `${picked.length} items` : one ? nameOf(one.path) : title
	);
	const totals = $derived.by(() => {
		if (!picked.length) return null;
		const sum = { folders: 0, files: 0, whole: true };
		for (const i of picked) {
			if (!i.directory) {
				sum.files++;
				continue;
			}
			const held = files.heldDeep.get(i.path);
			if (!held) return null;
			// one folder is described by what is in it; several count themselves too
			sum.folders += held.folders + (one ? 0 : 1);
			sum.files += held.files;
			sum.whole &&= held.whole;
		}
		return sum;
	});
	// counting everything below takes many requests, so wait until the choice has settled
	$effect(() => {
		if (!wide.current || !picked.length) return;
		if (one && !cabinetFor(one.path))
			return void files.count(one.directory ? [one.path] : [], false);
		const paths = picked.filter((i) => i.directory).map((i) => i.path);
		// one cabinet is prefetched on /cloud, or small enough to count straight away
		if (one) return void files.count(paths, true);
		const control = new AbortController();
		const t = setTimeout(() => files.count(paths.slice(0, 100), true, control.signal), 500);
		return () => {
			clearTimeout(t);
			control.abort();
		};
	});
	const facts = $derived.by((): [string, string][] => {
		const least = totals && !totals.whole ? 'At least ' : '';
		if (picked.length > 1) return [['Holds', totals ? least + inWords(totals) : 'Counting…']];
		if (one) {
			const cabinet = one.directory && !!cabinetFor(one.path);
			const held = files.held.get(one.path);
			const all =
				cabinet && totals ? `, ${least.toLowerCase()}${totals.folders} folders in all` : '';
			return [
				[
					'Kind',
					kindOf({
						basename: nameOf(one.path),
						filename: one.path,
						type: one.directory ? 'directory' : 'file'
					})
				],
				one.directory
					? ['Holds', held ? inWords(held, cabinet) + all : '…']
					: ['Size', formatBytes(one.size ?? 0)],
				['Changed', one.lastmod ? formatModified(one.lastmod) : 'Unknown'],
				['In', parentOf(one.path)],
				['Access', one.edit ? 'Can edit' : 'View only']
			];
		}
		const own = entries?.filter((e) => e.type === 'directory').length ?? 0;
		const rest = (entries?.length ?? 0) - own;
		const dirs = own + locked.length;
		const top = at === '/cloud';
		return [
			...(top ? [] : ([['Kind', cabinetFor(at) ? 'Cabinet' : 'Folder']] as [string, string][])),
			[
				'Holds',
				top
					? `${dirs} cabinet${dirs === 1 ? '' : 's'}, ${rest} file${rest === 1 ? '' : 's'}`
					: inWords({ folders: dirs, files: rest })
			],
			...(top || at === '/' ? [] : ([['In', parentOf(at)]] as [string, string][])),
			['Access', canAdd ? 'Can edit' : 'View only']
		];
	});

	// the images beside the one that is chosen are likely next
	$effect(() => {
		if (!photo) return;
		const near = neighborImages(rows, cursorAt).map((e) => {
			const img = new Image();
			img.src = files.fileHref(e.filename);
			return img;
		});
		return () => near.forEach((img) => (img.src = ''));
	});

	// --- keyboard ---
	const up = () => {
		if (crumbs.length) files.go(crumbs[crumbs.length - 1].href);
		else if (at !== '/') files.go(files.hrefOf(parentOf(at)));
	};
	const add = (e: MouseEvent) => {
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		files.sheet = { kind: 'add', to: at, spot: { x: box.left, y: box.bottom } };
	};

	function onkeydown(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		if (e.key === 'Escape' && !e.defaultPrevented && !t.closest('dialog')) {
			if (help) help = false;
			else if (!files.escape() && crumbs.length) up();
			return;
		}
		if (files.sheet || help || e.ctrlKey || e.metaKey || e.altKey) {
			if (help && e.key === '?') help = false;
			return;
		}
		// never act while someone is typing, and leave Enter and space to other buttons
		if (t.closest('input, textarea, select, dialog')) return;
		if ((e.key === 'Enter' || e.key === ' ') && t.closest('button:not(.nm), a')) return;

		const cur = rows[cursorAt] as Entry | undefined;
		const chosen = picked.length ? picked : [];
		const single = chosen.length === 1 ? chosen[0] : null;
		const editable = chosen.length > 0 && chosen.every((i) => i.edit);
		const fixed = chosen.some((i) => i.directory && isRootFolder(i.path));
		const run: Record<string, (() => unknown) | false | undefined | null> = {
			ArrowDown: () => step(1, e.shiftKey),
			ArrowUp: () => step(-1, e.shiftKey),
			k: () => step(1, false),
			j: () => step(-1, false),
			K: () => step(1, true),
			J: () => step(-1, true),
			Enter: () => cur && files.open(itemOf(cur)),
			l: () => cur && files.open(itemOf(cur)),
			o: () => cur && files.open(itemOf(cur)),
			h: up,
			Backspace: up,
			' ': () => cur && choose(cur, { add: true }),
			a: () => {
				files.selecting = true;
				files.picked = rows.map(itemOf);
			},
			'/': () => finder.focus(),
			'?': () => (help = true),
			y: single && !single.directory && (() => files.copyLink(single.path)),
			s: chosen.length > 0 && (() => files.tools.download(chosen.map((i) => i.path))),
			p: uploads.left > 0 && (() => (uploads.paused ? uploads.resume() : uploads.pause())),
			F2: single && editable && !fixed && (() => files.startRename(single)),
			r: single && editable && !fixed && (() => files.startRename(single)),
			d: editable && (() => (files.sheet = { kind: 'delete', items: chosen })),
			Delete: editable && (() => (files.sheet = { kind: 'delete', items: chosen })),
			n: canAdd && (() => files.startCreate(at)),
			u: canAdd && (() => files.tools.upload(at, false)),
			U: canAdd && (() => files.tools.upload(at, true))
		};
		const go = run[e.key];
		if (!go) return;
		e.preventDefault();
		go();
	}

	// another folder starts at the top
	$effect.pre(() => {
		void at;
		untrack(() => {
			cursor = anchor = null;
			if (body) body.scrollTop = 0;
		});
	});
	/** Bring a row into view, after something was made or renamed. */
	export async function reveal(path: string) {
		await tick();
		cursor = path;
		body.querySelector(`[data-key="${CSS.escape(path)}"]`)?.scrollIntoView({ block: 'nearest' });
	}
</script>

<svelte:window {onkeydown} />

{#snippet nameForm()}
	<div class="edit">
		<NameInput {files} />
		<button type="button" class="txt gold" disabled={files.edit?.busy} onclick={() => files.save()}
			>Save</button
		>
		<button type="button" class="txt" onclick={() => (files.edit = null)}>Cancel</button>
		<span role="status" class="cut problem" title={files.edit?.problem}>{files.edit?.problem}</span>
	</div>
{/snippet}

<section aria-label="File explorer" class="xp fx" bind:this={root}>
	<div class="all" inert={!!files.sheet || help}>
		<header>
			{#if crumbs.length}
				<nav aria-label="Path" class="crumbs">
					<button
						type="button"
						class="crumb up"
						aria-label="Back to {crumbs[crumbs.length - 1].name}"
						onclick={up}><Icon d={ICONS.back} width={1.5} /></button
					>
					{#each crumbs as c, i (i)}
						{#if i}<span aria-hidden="true">/</span>{/if}
						<a
							class="crumb"
							href={c.href}
							aria-label="Back to {c.name}"
							onclick={(e) => {
								if (e.ctrlKey || e.metaKey || e.shiftKey) return;
								e.preventDefault();
								files.go(c.href);
							}}><span class="cut">{c.name}</span></a
						>
					{/each}
				</nav>
			{/if}
			<div class="top">
				<h1><span class="cut" {title}>{title}</span></h1>
				<label class="find">
					<input
						type="text"
						bind:this={finder}
						bind:value={files.query}
						placeholder="Search {title}"
						aria-label="Search {title}"
						autocomplete="off"
						spellcheck="false"
					/>
					{#if files.query}
						<button type="button" class="txt" onclick={() => (files.query = '')}>Clear</button>
					{/if}
				</label>
				{#if cabinetHref}
					<a
						class="pill"
						href={cabinetHref}
						onclick={(e) => {
							if (e.ctrlKey || e.metaKey || e.shiftKey) return;
							e.preventDefault();
							files.go(cabinetHref);
						}}><Icon d={ICONS.cabinet} />Show cabinet</a
					>
				{/if}
				{#if canAdd}
					<button type="button" class="pill" aria-label="Add to {title}" onclick={add}
						><Icon d={ICONS.plus} width={1.4} />Add</button
					>
				{/if}
			</div>
			{@render children?.()}
		</header>

		<div class="body">
			<!-- clicking beside the rows lets go of them; Escape does the same -->
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<div
				class="list scroll"
				bind:this={body}
				onclick={(e) => {
					if (!(e.target as HTMLElement).closest('tr, button') && !files.edit)
						files.stopSelecting();
				}}
			>
				<table aria-label={title} class:multi>
					<thead>
						<tr>
							{#each COLUMNS as [key, name], i (key)}
								<th
									scope="col"
									class="c{i + 1}"
									aria-sort={by !== key ? 'none' : down ? 'descending' : 'ascending'}
								>
									<button type="button" class="sort" onclick={() => sort(key)}
										>{name}<span
											style:opacity={by === key ? 1 : 0}
											style:rotate={down ? '180deg' : '0deg'}
											><Icon d={ICONS.fold} size={12} width={2} /></span
										></button
									>
								</th>
							{/each}
							<th scope="col" class="c5"><span class="sr">Actions</span></th>
						</tr>
					</thead>
					<tbody>
						{#if drafting}
							<tr class="draft">
								<th scope="row" class="c1">
									<div class="cell">
										<span class="box"><Icon d={ICONS.newFolder} size={18} width={1.1} /></span>
										{@render nameForm()}
									</div>
								</th>
								<td colspan="4"></td>
							</tr>
						{/if}
						{#each rows as e, i (e.filename)}
							{@const kind = kindOf(e)}
							{@const sel = files.paths.has(e.filename)}
							{@const size = sizeOf(e)}
							{@const changed = formatModified(e.lastmod)}
							<!-- the name in the row is the button; these only widen it -->
							<tr
								class:picked={sel}
								class:tall={!!q}
								data-key={e.filename}
								aria-selected={sel}
								onclick={(ev) => {
									if (files.edit) return;
									choose(e, { range: ev.shiftKey, add: ev.ctrlKey || ev.metaKey });
								}}
								onmousedown={(ev) => {
									// a range of rows, not of their text
									if (ev.shiftKey) ev.preventDefault();
								}}
								ondblclick={() => !files.edit && files.open(itemOf(e))}
								oncontextmenu={(ev) => !files.edit && menu(ev, e)}
							>
								<th scope="row" class="c1">
									<div class="cell">
										<button
											type="button"
											class="box"
											role="checkbox"
											aria-checked={sel}
											aria-label="Select {e.basename}"
											tabindex="-1"
											ondblclick={(ev) => ev.stopPropagation()}
											onclick={(ev) => {
												ev.stopPropagation();
												choose(e, { add: true });
											}}
										>
											<span class="tick"><Icon d={ICONS.tick} size={12} width={2.2} /></span>
											<span class="ico"><Icon d={iconOf(kind)} size={18} width={1.1} /></span>
										</button>
										{#if editing === e.filename}
											{@render nameForm()}
										{:else}
											<button
												type="button"
												class="nm"
												tabindex={i === cursorAt ? 0 : -1}
												title={e.basename}
												aria-label="{[kind, e.basename].join(' ')}, {[size, `changed ${changed}`]
													.filter(Boolean)
													.join(', ')}{q ? `, ${whereIs(e.filename)}` : ''}"
											>
												<span class="cut">{e.basename}</span>
												{#if q}<span class="cut under">{whereIs(e.filename)}</span>{/if}
											</button>
										{/if}
									</div>
								</th>
								<td class="c2">{kind}</td>
								<td class="c3">{size}</td>
								<td class="c4">{changed}</td>
								<td class="c5">
									<button
										type="button"
										class="dots"
										aria-label="More for {e.basename}"
										ondblclick={(ev) => ev.stopPropagation()}
										onclick={(ev) => menu(ev, e)}
									>
										<svg
											aria-hidden="true"
											width="16"
											height="16"
											viewBox="0 0 16 16"
											fill="currentColor"
											><circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle
												cx="13"
												cy="8"
												r="1.25"
											/></svg
										>
									</button>
								</td>
							</tr>
						{/each}
						{#each barred as name (name)}
							<tr class="locked" aria-disabled="true">
								<th scope="row" class="c1">
									<div class="cell">
										<span class="box"><Icon d={ICONS.cabinet} size={18} width={1.1} /></span>
										<span class="cut" title={name}>{name}</span>
									</div>
								</th>
								<td class="c2">Cabinet</td>
								<td class="c3">No access</td>
								<td class="c4"></td>
								<td class="c5"></td>
							</tr>
						{/each}
					</tbody>
				</table>
				{#if waiting}
					<div aria-hidden="true">
						{#each [62, 44, 71, 38, 55, 48] as w (w)}
							<div class="ghost"><span style:width="{w}%"></span></div>
						{/each}
					</div>
				{:else if !total && !drafting}
					<div class="blank">
						{#if q && files.searchFailed}
							<p>The search did not work. Try again.</p>
						{:else if q && files.found?.whole}
							<p>Nothing under {title} is called “{q}”.</p>
						{:else if q}
							<p>Nothing called “{q}” so far. Not every folder could be searched.</p>
						{:else if failed}
							<p>This folder could not be fetched.</p>
							<button type="button" class="txt gold" onclick={() => files.reconnect()}
								>Try again</button
							>
						{:else}
							<p>Nothing in here yet.</p>
							{#if canAdd}
								<button type="button" class="txt gold" onclick={() => files.tools.upload(at, false)}
									>Upload files</button
								>
								<button type="button" class="txt gold" onclick={() => files.startCreate(at)}
									>New folder</button
								>
							{/if}
						{/if}
					</div>
				{/if}
			</div>

			<aside aria-label="Details" class="scroll">
				{#if preview}
					<div class="picture" aria-hidden="true">
						{#if preview === 'env'}
							<div class="sheet env env{hash(heading) % 3}">
								<span><span class="cut">{heading}</span></span>
							</div>
						{:else if preview === 'paper'}
							<div class="sheet paper" class:photo={!!photo}>
								{#if photo}
									<img src={photo} alt="" onerror={() => (broken = one?.path ?? null)} />
								{:else}
									{heading}<span>{facts[0][1]}</span>
								{/if}
							</div>
						{:else}
							<div class="pile">
								<div class="paper"></div>
								<div class="paper"></div>
								<div class="paper">{picked.length}</div>
							</div>
						{/if}
					</div>
				{/if}
				<h2>{heading}</h2>
				<dl>
					{#each facts as [k, v] (k)}
						<div>
							<dt>{k}</dt>
							<dd>{v}</dd>
						</div>
					{/each}
				</dl>
				<div class="acts">
					{#if one}
						<button type="button" class="big" onclick={() => files.open(one)}
							>{one.directory && cabinetFor(one.path) ? 'Open cabinet' : 'Open'}</button
						>
					{/if}
					{#each acts as a (a.name)}
						<button type="button" class="opt" class:warn={a.warn} onclick={a.go}
							><Icon d={a.icon} size={18} width={1.15} />{a.name}</button
						>
					{/each}
				</div>
			</aside>
		</div>

		<footer>
			<span class="count" role="status">{counter}</span>
			<span
				class="cut note"
				class:problem={files.note?.bad && !files.offline}
				role="status"
				title={files.note?.text}
				>{files.offline
					? `Offline. List from ${new Date(files.loadedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
					: files.note?.text}</span
			>
			{#if files.offline}
				<button type="button" class="txt gold" onclick={() => files.reconnect()}>Try again</button>
			{:else if files.note?.bad}
				<button type="button" class="txt" onclick={() => (files.note = null)}>Dismiss</button>
			{/if}
			{#if uploads.files.length}<UploadLine pop />{/if}
			{#if space}
				<span class="space">
					<span aria-hidden="true"
						><span style:width="{(100 * space.used) / space.total}%"></span></span
					>{formatBytes(space.used)} used, {formatBytes(space.free)} free
				</span>
			{/if}
		</footer>
	</div>
	<Popup {files} bottom={false} />
	{#if help}<HelpOverlay canEdit={canAdd} onclose={() => (help = false)} />{/if}
</section>

<style lang="scss">
	.xp {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 100%;
		background: #12100e;
	}
	.all {
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	header {
		padding: 20px 32px 0;
	}
	.top {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px 20px;
		min-height: 44px;
	}
	h1 {
		flex: 1 1 200px;
		min-width: 0;
		margin: 0;
		font-size: 28px;
		line-height: 36px;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: #f3eee3;
	}
	.find {
		flex: 0 1 280px;
	}
	.body {
		flex: 1;
		min-height: 0;
		display: flex;
		margin-top: 14px;
	}
	.list {
		flex: 1;
		min-width: 0;
		padding: 0 20px 32px;
		scroll-padding: 36px 0 8px;
	}

	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		font-size: 14px;
		color: #ded8cb;
	}
	.c2 {
		width: 13%;
	}
	.c3 {
		width: 19%;
	}
	.c4 {
		width: 13%;
	}
	.c5 {
		width: 52px;
	}
	thead th {
		position: sticky;
		top: 0;
		z-index: 2;
		height: 34px;
		padding: 0;
		background: #12100e;
		border-bottom: 1px solid #2a2620;
		text-align: left;
	}
	.sort {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		height: 33px;
		padding: 0 12px;
		border: 0;
		background: none;
		color: #8c867b;
		font: inherit;
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		&:hover {
			color: #ded8cb;
		}
		.c1 & {
			padding-left: 48px;
		}
	}
	tbody {
		th,
		td {
			height: 42px;
			padding: 0 12px;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			font-weight: 400;
			text-align: left;
			border-bottom: 1px solid #1c1916;
		}
		th {
			padding: 0;
			border-radius: 8px 0 0 8px;
		}
		td {
			font-size: 13px;
			color: #8c867b;
			font-variant-numeric: tabular-nums;
			&.c5 {
				padding: 0 8px;
				border-radius: 0 8px 8px 0;
			}
		}
		tr {
			cursor: default;
			&:not(.locked):hover > * {
				background: rgba(243, 238, 227, 0.035);
			}
			&.picked > * {
				background: rgba(217, 184, 119, 0.12);
				border-bottom-color: transparent;
			}
			&.picked td {
				color: #b9b09d;
			}
			&.locked th {
				color: #8c867b;
				.box {
					color: #6b655b;
					cursor: default;
				}
			}
			&.draft th {
				overflow: visible;
			}
		}
	}
	.cell {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.box {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 42px;
		padding: 0;
		border: 0;
		background: none;
		color: #a88f5f;
		cursor: pointer;
		.tick {
			display: none;
		}
	}
	/* a single highlighted row keeps its icon; ticks are for choosing several */
	tr:not(.draft) .box:hover,
	.multi .picked .box {
		.tick {
			display: flex;
		}
		.ico {
			display: none;
		}
	}
	table:not(.multi) .picked .box:hover .tick {
		border-color: #7d766a;
		background: none;
		color: transparent;
	}
	.nm {
		flex: 1;
		min-width: 0;
		min-height: 42px;
		padding: 0 8px 0 0;
		border: 0;
		border-radius: 6px;
		background: none;
		color: #f3eee3;
		font: inherit;
		text-align: left;
		cursor: default;
		.under {
			margin-top: 1px;
		}
		.tall & {
			min-height: 54px;
		}
	}
	.dots {
		opacity: 0;
		tr:hover &,
		.picked &,
		&:focus-visible {
			opacity: 1;
		}
	}
	.edit {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 4px;
		:global(.name) {
			flex: 0 1 280px;
			min-width: 90px;
		}
		.problem {
			font-size: 12px;
		}
	}
	.blank {
		padding: 28px 12px;
	}

	aside {
		flex: 0 0 312px;
		box-sizing: border-box;
		padding: 14px 24px 24px;
		border-left: 1px solid #231f1a;
		@media (max-width: 999px) {
			display: none;
		}
	}
	.picture {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 208px;
		margin-bottom: 18px;
	}
	.sheet {
		position: relative;
		box-sizing: border-box;
		width: 150px;
		height: 194px;
		color: #2a2521;
	}
	.env {
		filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.5));
		> span {
			position: absolute;
			left: 13%;
			right: 13%;
			top: 65.5%;
			height: 22%;
			display: flex;
			align-items: center;
			justify-content: center;
			font-family: 'Special Elite', monospace;
			font-size: 15px;
		}
	}
	.sheet.paper {
		overflow: hidden;
		padding: 14px;
		transform: rotate(-1.2deg);
		font-size: 14px;
		line-height: 19px;
		overflow-wrap: anywhere;
		box-shadow: 0 10px 20px rgba(0, 0, 0, 0.45);
		> span {
			position: absolute;
			left: 14px;
			bottom: 12px;
			font-size: 12px;
			color: #6a6054;
		}
		/* the sheet takes the shape of the photo on it */
		&.photo {
			width: auto;
			height: auto;
			max-width: 100%;
			padding: 8px;
		}
		img {
			display: block;
			max-width: 100%;
			max-height: 180px;
		}
	}
	.pile {
		position: relative;
		width: 170px;
		height: 200px;
		div {
			position: absolute;
			left: 18px;
			top: 10px;
			width: 132px;
			height: 172px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-family: 'Special Elite', monospace;
			font-size: 40px;
			color: #2a2521;
			box-shadow: 0 6px 12px rgba(0, 0, 0, 0.4);
			&:nth-child(1) {
				left: 22px;
				top: 8px;
				transform: rotate(7deg);
			}
			&:nth-child(2) {
				left: 14px;
				transform: rotate(-5deg);
			}
		}
	}
	h2 {
		margin: 0;
		font-size: 16px;
		line-height: 22px;
		font-weight: 600;
		color: #f3eee3;
		overflow-wrap: anywhere;
	}
	dl {
		margin: 12px 0 20px;
		font-size: 13px;
		line-height: 19px;
		div {
			display: flex;
			gap: 16px;
			padding: 5px 0;
		}
	}
	dt {
		flex: 0 0 68px;
		color: #8c867b;
	}
	dd {
		flex: 1;
		min-width: 0;
		margin: 0;
		color: #ded8cb;
		overflow-wrap: anywhere;
	}
	.acts {
		display: flex;
		flex-direction: column;
		margin: 0 -10px;
		.big {
			margin: 0 10px 8px;
		}
		.opt {
			padding: 0 10px;
		}
	}

	footer {
		display: flex;
		align-items: center;
		gap: 28px;
		min-height: 48px;
		padding: 0 32px;
		border-top: 1px solid #231f1a;
		font-size: 12px;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
	}
	.count,
	.space {
		white-space: nowrap;
	}
	.note {
		flex: 1;
		font-size: 13px;
		color: #ded8cb;
		&.problem {
			color: #e39a83;
		}
	}
	.space {
		display: flex;
		align-items: center;
		gap: 12px;
		> span {
			width: 90px;
			height: 2px;
			background: #2a2620;
			span {
				display: block;
				height: 2px;
				background: #8c7a55;
			}
		}
	}
</style>
