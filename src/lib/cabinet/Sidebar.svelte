<script lang="ts">
	import { formatModified } from '../../routes/cloud/files/format';
	import type { Bay, Folder } from './model';

	let {
		name,
		path,
		bays,
		folders,
		active,
		selected,
		hovered,
		filter = $bindable(),
		canEdit,
		usage,
		onhover,
		onpick,
		onopen,
		onopensub,
		ondrawer,
		onscrollto,
		onjump,
		onupload,
		onuploadfolder,
		onnewfolder,
		selecting,
		isPicked,
		target,
		onselect,
		ontool
	}: {
		name: string;
		/** Storage path of the cabinet. */
		path: string;
		bays: Bay[];
		folders: Folder[];
		active: number;
		selected: string | null;
		hovered: string | null;
		filter: string;
		canEdit: boolean;
		usage: string;
		onhover: (key: string | null) => void;
		onpick: (f: Folder) => void;
		onopen: (f: Folder) => void;
		onopensub: (f: Folder, sub: string) => void;
		/** A drawer heading was clicked. */
		ondrawer: (d: number) => void;
		/** The list was scrolled to a drawer. */
		onscrollto: (d: number) => void;
		/** A letter was clicked; the folder it lands on. */
		onjump: (f: Folder) => void;
		onupload: () => void;
		onuploadfolder: () => void;
		onnewfolder: () => void;
		selecting: boolean;
		isPicked: (f: Folder) => boolean;
		/** Name of the folder that uploads and new folders go into. */
		target: string;
		onselect: () => void;
		ontool: (tool: 'rename' | 'move' | 'download' | 'delete', f: Folder) => void;
	} = $props();

	let list: HTMLElement;
	// a scroll we started ourselves stays muted until it has fully come to rest
	let holdUntil = 0;

	const q = $derived(filter.trim().toLowerCase());
	const letterOf = (f: Folder) => {
		const c = f.name.charAt(0).toUpperCase();
		return /[A-Z]/.test(c) ? c : '#';
	};
	// v19 writes "Dec 3", the explorer "Dec 03"
	const date = (f: Folder) => formatModified(f.modified).replace(' 0', ' ');

	const groups = $derived.by(() => {
		const shown = bays[Math.min(active, bays.length - 1)];
		return bays.flatMap((bay, d) => {
			if (bay.part > 1) return [];
			const all = folders.filter((f) => f.group === bay.group);
			const rows = all
				.filter((f) => !q || f.name.toLowerCase().includes(q))
				.map((f, i, hits) => {
					const before = hits[i - 1];
					const sameBay = before?.bay === f.bay;
					const isNew = !sameBay || letterOf(before) !== letterOf(f);
					const b = bays[f.bay];
					return {
						f,
						mark: isNew ? letterOf(f) : '',
						gap: isNew && sameBay ? 7 : 0,
						part: !q && b.of > 1 && !sameBay ? `Drawer ${b.part} of ${b.of}` : ''
					};
				});
			if (q && !rows.length) return [];
			return {
				d,
				name: bay.label,
				rows,
				count: q ? `${rows.length} of ${all.length}` : `${all.length}`,
				total: all.length,
				lit: shown?.group === bay.group
			};
		});
	});
	const shownCount = $derived(groups.reduce((n, g) => n + g.rows.length, 0));
	const rail = $derived([
		...new Set(
			folders
				.filter((f) => f.bay === active && (!q || f.name.toLowerCase().includes(q)))
				.map(letterOf)
		)
	]);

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
		if (
			row.offsetTop < list.scrollTop + 60 ||
			row.offsetTop > list.scrollTop + list.clientHeight - 130
		)
			list.scrollTo({ top: lineTo(row.offsetTop), behavior: now ? 'auto' : 'smooth' });
	}

	export function showDrawer(d: number, now = false) {
		if (filter) return;
		const rows = list.querySelectorAll<HTMLElement>(`[data-key][data-d="${d}"]`);
		const row = rows.length
			? rows[Math.min(7, rows.length >> 1)]
			: list.querySelector<HTMLElement>(`.head[data-d="${d}"]`)?.parentElement;
		if (range() <= 0 || !row) return;
		hold(900);
		list.scrollTo({ top: lineTo(row.offsetTop), behavior: now ? 'auto' : 'smooth' });
	}

	// Reading line: slides from the top of the list to the bottom as you scroll, so the first and
	// last folders both get their drawer opened.
	function onscroll() {
		if (Date.now() < holdUntil) {
			holdUntil = Math.max(holdUntil, Date.now() + 450);
			return;
		}
		if (range() <= 0) return;
		const line = list.scrollTop + (list.scrollTop / range()) * list.clientHeight;
		let d = 0;
		for (const el of list.querySelectorAll<HTMLElement>('[data-d]')) {
			const box = el.tagName === 'BUTTON' ? el.parentElement! : el;
			if (box.offsetTop > line) break;
			d = Number(el.dataset.d);
		}
		if (d !== active) onscrollto(d);
	}

	function jump(letter: string) {
		const f = folders.find((x) => x.bay === active && letterOf(x) === letter);
		if (!f) return;
		hold(900);
		const row = rowOf(f.key);
		if (row) list.scrollTo({ top: row.offsetTop - 40, behavior: 'smooth' });
		onjump(f);
	}
</script>

<aside aria-label="Folders">
	<div class="top">
		<h1>
			<a class="crumb" href="/cloud/files?path=/cloud">cloud</a> /
			<span class="root" title={name}>{name}</span>
		</h1>
		<button
			type="button"
			class="act"
			class:lit={selecting}
			aria-label="Select items"
			aria-pressed={selecting}
			title="Select"
			onclick={onselect}
		>
			<svg aria-hidden="true" viewBox="0 0 16 16"
				><path d="M2.5 4.2l1.2 1.2 2-2.4M2.5 10.7l1.2 1.2 2-2.4M8.5 4.5h5M8.5 11h5" /></svg
			>
		</button>
		{#if canEdit}
			<button
				type="button"
				class="act"
				aria-label="Upload files"
				title="Upload files to {target}"
				onclick={onupload}
			>
				<svg aria-hidden="true" viewBox="0 0 16 16"
					><path d="M8 10.5v-8M5 5.2l3-3 3 3M2.5 10.5v3h11v-3" /></svg
				>
			</button>
			<button
				type="button"
				class="act"
				aria-label="Upload folder"
				title="Upload folder to {target}"
				onclick={onuploadfolder}
			>
				<svg aria-hidden="true" viewBox="0 0 16 16"
					><path d="M1.8 12.8V3.2h4l1.4 1.6h7v8z" /><path
						d="M8 11V7.2M6.3 8.8L8 7.1l1.7 1.7"
					/></svg
				>
			</button>
			<button
				type="button"
				class="act"
				aria-label="New folder"
				title="New folder in {target}"
				onclick={onnewfolder}
			>
				<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" /></svg>
			</button>
		{/if}
	</div>

	<label class="find">
		<input
			type="text"
			bind:value={filter}
			placeholder="Find a folder"
			aria-label="Find a folder"
			autocomplete="off"
			spellcheck="false"
			onkeydown={(e) => {
				if (e.key === 'Escape' && filter) {
					e.stopPropagation();
					filter = '';
				}
			}}
		/>
		<span>{q ? `${shownCount} of ${folders.length}` : folders.length}</span>
	</label>

	<div class="lists">
		<div class="list" bind:this={list} {onscroll}>
			{#each groups as g (g.d)}
				<div class="group">
					<button
						type="button"
						class="head"
						class:lit={g.lit}
						data-d={g.d}
						aria-label="Drawer {g.name}, {g.total} folders"
						title={g.name}
						onclick={() => ondrawer(g.d)}
					>
						<span class="clip">{g.name}</span><span class="count">{g.count}</span>
					</button>
					{#each g.rows as r (r.f.key)}
						{@const on = r.f.key === selected}
						{@const ticked = selecting && isPicked(r.f)}
						{#if r.part}<div class="part"><span>{r.part}</span><span class="rule"></span></div>{/if}
						<div data-d={r.f.bay} data-key={r.f.key} style:padding-top="{r.gap}px">
							<button
								type="button"
								class="row"
								class:bright={on || ticked || r.f.key === hovered}
								class:dim={r.f.bay !== active && !q}
								aria-expanded={selecting ? undefined : on}
								aria-pressed={selecting ? ticked : undefined}
								title={r.f.name}
								onmouseenter={() => onhover(r.f.key)}
								onmouseleave={() => onhover(null)}
								onfocus={() => onhover(r.f.key)}
								onblur={() => onhover(null)}
								onclick={() => onpick(r.f)}
							>
								<span class="mark" aria-hidden="true">{ticked ? '✓' : r.mark}</span>
								<span class="clip" class:strong={on}>{r.f.name}</span>
								<span class="date">{date(r.f)}</span>
							</button>
							<div class="more" class:open={on} inert={!on}>
								<div>
									<div class="path clip">{[path, ...r.f.path].join('/')}</div>
									<button type="button" class="openit" onclick={() => onopen(r.f)}
										>{r.f.pockets ? 'Open accordion' : 'Open folder'}</button
									>
									{#if on && !selecting && !r.f.loose}
										<div class="tools">
											{#if canEdit}
												<button type="button" onclick={() => ontool('rename', r.f)}>Rename</button>
												<button type="button" onclick={() => ontool('move', r.f)}>Move</button>
											{/if}
											<button type="button" onclick={() => ontool('download', r.f)}>Download</button
											>
											{#if canEdit}
												<button type="button" onclick={() => ontool('delete', r.f)}>Delete</button>
											{/if}
										</div>
									{/if}
									<div class="subs">
										{#if on}
											{#each r.f.folders as sub (sub)}
												<button
													type="button"
													class="sub clip"
													title={sub}
													onclick={() => onopensub(r.f, sub)}>{sub}</button
												>
											{/each}
										{/if}
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/each}
			{#if !shownCount && q}
				<p class="none">Nothing filed under “{filter}”.</p>
			{:else if !bays.length}
				<p class="none">Nothing filed here yet.</p>
			{/if}
		</div>
		{#if rail.length > 6}
			<nav aria-label="Jump to letter">
				{#each rail as letter (letter)}
					<button
						type="button"
						class="jump"
						aria-label="Jump to {letter}"
						onclick={() => jump(letter)}>{letter}</button
					>
				{/each}
			</nav>
		{/if}
	</div>

	<div class="foot"><span>zt@homelab</span><span>{usage}</span></div>
</aside>

<style lang="scss">
	aside {
		flex: 1 1 284px;
		min-width: 0;
		height: 100%;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		background: #12100e;
	}
	.clip {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	button {
		cursor: pointer;
	}
	.top {
		display: flex;
		align-items: center;
		padding: 14px 10px 0 24px;
	}
	h1 {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		margin: 0;
		font-size: 13px;
		font-weight: 500;
		color: #8c867b;
	}
	.root {
		color: #f3eee3;
	}
	.crumb {
		color: #8c867b;
		text-decoration: none;
		&:hover {
			color: #f3eee3;
		}
	}
	.act {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
		padding: 0;
		border: 0;
		border-radius: 6px;
		background: none;
		color: #a8a194;
		transition:
			color 120ms,
			background 120ms;
		&:hover {
			color: #f3eee3;
			background: rgba(243, 238, 227, 0.07);
		}
		&.lit {
			color: #e3c78d;
			background: rgba(217, 184, 119, 0.14);
		}
		svg {
			width: 16px;
			height: 16px;
			fill: none;
			stroke: currentColor;
			stroke-width: 1.25;
			stroke-linecap: round;
			stroke-linejoin: round;
		}
	}
	.act:focus-visible,
	.row:focus-visible,
	.jump:focus-visible,
	.crumb:focus-visible {
		outline: 2px solid #d9b877;
		outline-offset: 1px;
	}

	.find {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin: 14px 24px 8px;
		padding: 0 0 8px;
		border-bottom: 1px solid #322e28;
		transition: border-color 160ms;
		&:focus-within {
			border-color: #8c7a55;
		}
		input {
			flex: 1;
			min-width: 0;
			padding: 0;
			border: 0;
			outline: none;
			background: none;
			color: #f3eee3;
			font: inherit;
			font-size: 15px;
			&::placeholder {
				color: #8c867b;
			}
		}
		span {
			font-size: 12px;
			color: #8c867b;
			font-variant-numeric: tabular-nums;
		}
	}

	.lists {
		flex: 1;
		min-height: 0;
		display: flex;
	}
	.list {
		position: relative;
		flex: 1;
		min-width: 0;
		overflow-y: auto;
		padding: 4px 0 20px;
		scrollbar-width: none;
		overflow-anchor: none;
	}
	.group {
		padding-bottom: 12px;
	}
	.head {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: baseline;
		gap: 10px;
		box-sizing: border-box;
		width: 100%;
		padding: 9px 14px 7px 24px;
		border: 0;
		background: #12100e;
		color: #c9c1b2;
		font: inherit;
		font-size: 13px;
		font-weight: 600;
		text-align: left;
		&.lit {
			color: #e3c78d;
		}
		&:hover {
			color: #fffaf0;
		}
		&:focus-visible {
			outline: 2px solid #d9b877;
			outline-offset: -2px;
		}
		.clip {
			flex: 1;
		}
	}
	.count {
		font-size: 12px;
		font-weight: 400;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
	}
	.part {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 14px 4px 48px;
		font-size: 11px;
		color: #8c867b;
	}
	.rule {
		flex: 1;
		height: 1px;
		background: #2a2620;
	}
	.row {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr) auto;
		align-items: baseline;
		box-sizing: border-box;
		width: 100%;
		padding: 5px 14px 5px 24px;
		border: 0;
		background: none;
		color: #ded8cb;
		font: inherit;
		font-size: 14px;
		line-height: 19px;
		text-align: left;
		transition: color 160ms;
		&.dim {
			color: #938c80;
		}
		&.bright,
		&:hover {
			color: #fffaf0;
		}
	}
	.mark {
		font-size: 11px;
		color: #a88f5f;
	}
	.strong {
		font-weight: 600;
	}
	.date {
		padding-left: 12px;
		font-size: 12px;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
	}
	.more {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
		&.open {
			grid-template-rows: 1fr;
		}
		> div {
			overflow: hidden;
			margin-left: 48px;
			font-size: 12px;
			line-height: 18px;
			color: #8c867b;
		}
	}
	.path {
		padding: 0 14px 8px 0;
	}
	.openit {
		margin: 0 0 8px;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 500;
		color: #d9b877;
		&:hover {
			color: #f3dcab;
		}
	}
	.tools {
		display: flex;
		gap: 12px;
		padding: 0 0 8px;
		button {
			padding: 0;
			border: 0;
			background: none;
			color: #b3ab9c;
			font: inherit;
			&:hover {
				color: #fffaf0;
			}
		}
	}
	.tools button:focus-visible,
	.openit:focus-visible,
	.sub:focus-visible {
		outline: 2px solid #d9b877;
		outline-offset: 2px;
	}
	.subs {
		padding: 0 14px 8px 0;
	}
	.sub {
		display: block;
		width: 100%;
		padding: 3px 0;
		border: 0;
		background: none;
		color: #b3ab9c;
		font: inherit;
		text-align: left;
		&:hover {
			color: #fffaf0;
		}
	}
	.none {
		margin: 8px 24px 0 48px;
		color: #8c867b;
	}

	nav {
		flex: 0 0 26px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-bottom: 12px;
	}
	.jump {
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
		transition: color 160ms;
		&:hover {
			color: #fffaf0;
		}
	}
	.foot {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 24px 16px;
		font-size: 12px;
		color: #8c867b;
		font-variant-numeric: tabular-nums;
	}
</style>
