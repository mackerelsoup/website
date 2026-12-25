<script lang="ts">
	import { formatBytes, formatModified } from '../../routes/cloud/files/format';
	import {
		binding,
		fileKind,
		hash,
		LOOSE,
		stagger,
		type Contents,
		type Entry,
		type Folder
	} from './model';

	let {
		folder,
		trail,
		loose,
		contents,
		picked,
		ontoggle,
		onopen,
		oncrumb,
		onback,
		onretry
	}: {
		/** The folder in the drawer this was taken from. */
		folder: Folder;
		/** Names below `folder`: the pocket, then any envelopes. Empty for a plain folder. */
		trail: string[];
		/** The open pocket holds the folder's own loose files. */
		loose: boolean;
		contents: Contents | Promise<Contents>;
		/** Storage paths ticked while selecting, null otherwise. */
		picked: Set<string> | null;
		ontoggle: (e: Entry) => void;
		onopen: (name: string) => void;
		/** Go back to the first `n` names of the trail. */
		oncrumb: (n: number) => void;
		onback: () => void;
		onretry: () => void;
	} = $props();

	const MAX_TABS = 4;
	const names = $derived([folder.name, ...trail, ...(loose ? [LOOSE] : [])]);
	const depth = $derived(names.length - 1);
	const at = $derived([...folder.id.split('/', 1), folder.name, ...names.slice(1)]);
	const id = $derived(at.join('/'));
	// papers are scattered by position, seeded by the folder they are in
	const seed = $derived(!depth ? folder.name : loose ? `${folder.name}loose` : id);

	const stock = (n: number) =>
		n >= 2 ? `openenv${hash(at.slice(0, n + 2).join('/')) % 3}` : `open${hash(names[1] ?? '') % 5}`;
	const cls = $derived(depth ? stock(depth) : `open${folder.sheet}`);

	const hiddenTabs = $derived(Math.max(0, names.length - MAX_TABS));
	const column = $derived(names.length - 1 - hiddenTabs);
	const crumbs = $derived(
		names.slice(hiddenTabs, -1).map((name, k) => {
			const n = hiddenTabs + k;
			const far = names.length - 1 - n;
			return {
				n,
				name,
				label: k === 0 && hiddenTabs ? `… ${name}` : name,
				cls: n ? stock(n) : `open${[1, 2, 0][binding(folder.id, folder.pockets)]}`,
				back: `left:${-40 + 14 * far}px;top:${40 - 13 * far}px;width:${940 - 28 * far}px`,
				tab: `left:${6 + k * 200}px;top:${2 - 13 * far}px`
			};
		})
	);

	const date = (e: Entry) => formatModified(e.lastmod).replace(' 0', ' ');
	const split = (entries: Entry[]) => ({
		envelopes: entries.filter((e) => e.type === 'directory'),
		papers: entries.filter((e) => e.type === 'file')
	});
	const deal = (i: number, r: number, row: number, start: number) =>
		`--fx:${(2 - (i % 5)) * 160}px;--fy:${-120 - row * 200}px;--r:${r}deg;` +
		`animation-name:cab-deal;animation-delay:${start + stagger(i)}ms`;
</script>

{#each crumbs as c (c.n)}
	<div class="behind {c.cls}" aria-hidden="true" style={c.back}></div>
	<button
		type="button"
		class="crumbtab t-typed"
		aria-label="Back to {c.name}"
		title={c.name}
		style={c.tab}
		onclick={() => oncrumb(c.n)}><span>{c.label}</span></button
	>
{/each}
{#key id}
	<div class="stock {cls}" aria-hidden="true" style:animation-name="cab-lift"></div>
	<div class="heading" style:animation-name="cab-lift">
		<span class="t-typed" aria-hidden="true" style:left="{6 + column * 200}px"></span>
		<h2 title={names[depth]} style:left="{38 + column * 200}px">{names[depth]}</h2>
	</div>
{/key}
<button type="button" class="shut" style:animation-name="cab-veil" onclick={onback}>Put back</button
>

{#await contents}
	<p class="note late" role="status" style:animation-name="cab-veil">Fetching the papers…</p>
{:then { entries, error }}
	{#if error}
		<p class="note" role="alert">
			This folder could not be fetched.
			<button type="button" class="shut again" onclick={onretry}>Try again</button>
		</p>
	{:else if !entries?.length}
		<p class="note">Nothing filed here yet.</p>
	{:else}
		{@const { envelopes, papers } = split(entries)}
		{#key id}
			<ul class:scrolls={entries.length > 15}>
				{#each envelopes as e, i (e.filename)}
					{@const k = hash(id + e.basename)}
					<li style={deal(i, ((k % 7) - 3) * 0.5, 0, 240)}>
						<button
							type="button"
							class="sheet env{hash(`${id}/${e.basename}`) % 3}"
							aria-label="Envelope {e.basename}, modified {date(e)}"
							title={e.basename}
							class:ticked={picked?.has(e.filename)}
							aria-pressed={picked ? picked.has(e.filename) : undefined}
							onclick={() => (picked ? ontoggle(e) : onopen(e.basename))}
						>
							<span class="written">
								<span class="to">{e.basename}</span><span class="when">{date(e)}</span>
							</span>
						</button>
					</li>
				{/each}
				{#each papers as p, j (p.filename)}
					{@const i = envelopes.length + j}
					{@const kind = fileKind(p.basename)}
					<li style={deal(i, ((hash(j + seed + j) % 9) - 4) * 0.45, Math.floor(i / 5), 260)}>
						<a
							class="sheet paper"
							href="/cloud/file?path={encodeURIComponent(p.filename)}"
							target="_blank"
							rel="noopener"
							data-sveltekit-preload-data="off"
							class:ticked={picked?.has(p.filename)}
							onclick={(e) => {
								if (!picked) return;
								e.preventDefault();
								ontoggle(p);
							}}
							aria-label="{p.basename}, {kind}, {formatBytes(p.size)}{picked?.has(p.filename)
								? ', selected'
								: ''}"
							title={p.basename}
						>
							<span class="title">{p.basename}</span>
							<span class="facts"
								><span>{kind}</span><span class="size">{formatBytes(p.size)}</span></span
							>
						</a>
					</li>
				{/each}
			</ul>
		{/key}
	{/if}
{:catch}
	<p class="note" role="alert">
		This folder could not be fetched.
		<button type="button" class="shut again" onclick={onretry}>Try again</button>
	</p>
{/await}

<style lang="scss">
	.behind {
		position: absolute;
		height: 500px;
		filter: brightness(0.62);
	}
	.crumbtab {
		position: absolute;
		width: 208px;
		height: 72px;
		padding: 0;
		border: 0;
		color: #2a2521;
		font-family: 'Special Elite', monospace;
		font-size: 18px;
		line-height: 70px;
		filter: brightness(0.8) !important; /* over the shared tab artwork's own */
		cursor: pointer;
		pointer-events: auto;
		transition: translate 200ms cubic-bezier(0.2, 0.85, 0.3, 1);
		&:hover,
		&:focus-visible {
			translate: 0 -7px;
		}
		&:focus-visible {
			outline: 2px solid #d9b877;
			outline-offset: 2px;
		}
		span {
			display: block;
			margin: 0 26px;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			transform: translateY(1px);
		}
	}
	.stock {
		position: absolute;
		left: -40px;
		top: 40px;
		width: 940px;
		height: 716px;
		filter: drop-shadow(0 26px 34px rgba(0, 0, 0, 0.6));
		animation: 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.heading {
		position: absolute;
		left: 0;
		top: 0;
		width: 860px;
		animation: 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		span {
			position: absolute;
			top: -10px;
			width: 255px;
			height: 88px;
		}
		h2 {
			position: absolute;
			top: 5px;
			width: 190px;
			margin: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			font-family: 'Special Elite', monospace;
			font-size: 22.1px;
			font-weight: 400;
			line-height: 54px;
			text-align: center;
			transform: translateY(6.4px);
			color: #2a2521;
		}
	}
	.shut {
		position: absolute;
		right: 0;
		top: 62px;
		animation: 300ms ease 300ms both;
		&.again {
			position: static;
			display: block;
			margin: 16px auto 0;
			animation: none;
		}
	}
	.note {
		position: absolute;
		left: 0;
		right: 0;
		top: 300px;
		margin: 0;
		text-align: center;
		font-size: 16px;
		color: #2b2620;
	}
	/* a quick answer never shows the loading line */
	.late {
		animation: 300ms ease 400ms both;
	}
	ul {
		position: absolute;
		left: 20px;
		right: 20px;
		top: 112px;
		bottom: -40px;
		margin: 0;
		padding: 4px 0 60px;
		list-style: none;
		align-content: start;
		pointer-events: auto;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 34px 14px;
		&.scrolls {
			/* same sheet positions, but the list ends inside the folder and leaves room to tilt and lift */
			left: 8px;
			right: 8px;
			top: 100px;
			bottom: 24px;
			padding: 16px 12px 24px;
			overflow: hidden auto;
			scrollbar-width: thin;
			scrollbar-color: rgba(42, 37, 33, 0.45) transparent;
		}
	}
	li {
		pointer-events: auto;
		animation: 560ms cubic-bezier(0.2, 0.8, 0.25, 1) both;
	}
	.sheet {
		position: relative;
		display: block;
		box-sizing: border-box;
		width: 100%;
		height: 194px;
		padding: 0;
		border: 0;
		color: #2a2521;
		font-family: 'Special Elite', monospace;
		cursor: pointer;
		filter: drop-shadow(0 4px 6px rgba(20, 12, 6, 0.5));
		transition: translate 220ms cubic-bezier(0.2, 0.85, 0.3, 1);
		&:hover,
		&:focus-visible {
			translate: 0 -8px;
		}
		&:focus-visible {
			outline: 2px solid #d9b877;
			outline-offset: 2px;
		}
	}
	.ticked {
		translate: 0 -8px;
		outline: 3px solid #b98a3c;
		outline-offset: 1px;
		&::after {
			content: '✓';
			position: absolute;
			right: -8px;
			top: -8px;
			width: 26px;
			height: 26px;
			border-radius: 50%;
			background: #b98a3c;
			color: #17120c;
			font:
				600 15px/26px Geist,
				system-ui,
				sans-serif;
			text-align: center;
		}
	}
	.written {
		position: absolute;
		left: 15%;
		right: 15%;
		top: 65.5%;
		height: 22%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
	}
	.to {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 16px;
		line-height: 20px;
	}
	.when {
		font-size: 11.5px;
		line-height: 14px;
		color: #5d4b38;
	}
	.paper {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 16px 15px 14px;
		color: #2b2620;
		font: inherit;
		text-align: left;
		text-decoration: none;
		filter: drop-shadow(0 3px 5px rgba(20, 12, 6, 0.42));
	}
	.title {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 7;
		line-clamp: 7;
		overflow: hidden;
		font-size: 14px;
		font-weight: 500;
		line-height: 18px;
		overflow-wrap: anywhere;
	}
	.facts {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		color: #5d5547;
	}
	.size {
		font-variant-numeric: tabular-nums;
	}
</style>
