<script lang="ts" module>
	export interface Item {
		/** Storage path. */
		path: string;
		directory: boolean;
	}
	/** What an action did, in storage paths. Empty when it only partly worked. */
	export interface Change {
		created?: string;
		renamed?: [from: string, to: string];
		moved?: { from: string[]; to: string };
		deleted?: string[];
	}
	export const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
</script>

<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { deserialize } from '$app/forms';
	import { UploadManager } from '../../routes/cloud/files/upload.svelte';
	import UploadBlock from '../../routes/cloud/files/components/UploadBlock.svelte';

	let {
		demo,
		onchange,
		children
	}: {
		/** Sample data: its paths must never reach real storage. */
		demo: boolean;
		onchange: (c: Change) => Promise<void>;
		/** Shown in the same place as the messages. */
		children?: Snippet;
	} = $props();

	type Ask =
		| { kind: 'create'; parents: string[] }
		| { kind: 'rename'; item: Item }
		| { kind: 'move'; items: Item[]; targets: string[] }
		| { kind: 'delete'; items: Item[] };

	let dialog: HTMLDialogElement;
	let ask = $state<Ask | null>(null);
	let name = $state('');
	let place = $state('');
	let search = $state('');
	let problem = $state('');
	let busy = $state(false);
	let notice = $state<{ text: string; bad: boolean } | null>(null);

	const shown = $derived(
		ask?.kind === 'move'
			? ask.targets.filter((t) => t.toLowerCase().includes(search.trim().toLowerCase()))
			: []
	);
	const count = (items: Item[]) =>
		items.length === 1 ? `“${nameOf(items[0].path)}”` : `${items.length} items`;

	let fade: ReturnType<typeof setTimeout> | undefined;
	function tell(text: string, bad = false) {
		clearTimeout(fade);
		notice = { text, bad };
		if (!bad) fade = setTimeout(() => (notice = null), 5000);
	}

	async function start(next: Ask) {
		if (demo) return tell('This is sample data, so nothing can be changed.');
		ask = next;
		problem = search = '';
		name = next.kind === 'rename' ? nameOf(next.item.path) : '';
		place = next.kind === 'create' ? next.parents[0] : '';
		await tick();
		dialog.showModal();
		const input = dialog.querySelector<HTMLInputElement>('input');
		input?.focus();
		if (next.kind !== 'rename' || !input) return;
		// leave the extension out, as file managers do
		const dot = next.item.directory ? -1 : name.lastIndexOf('.');
		input.setSelectionRange(0, dot > 0 ? dot : name.length);
	}

	export const create = (parents: string[]) => start({ kind: 'create', parents });
	export const rename = (item: Item) => start({ kind: 'rename', item });
	export const move = (items: Item[], targets: string[]) => start({ kind: 'move', items, targets });
	export const remove = (items: Item[]) => start({ kind: 'delete', items });

	/** Post to one of the explorer's actions. `partly` means storage may have changed regardless. */
	async function post(
		action: string,
		fields: [string, string][]
	): Promise<{ error: string; partly?: boolean }> {
		const body = new FormData();
		for (const [k, v] of fields) body.append(k, v);
		try {
			const res = await fetch(`/cloud/files?/${action}`, {
				method: 'POST',
				body,
				headers: { accept: 'application/json', 'x-sveltekit-action': 'true' }
			});
			const result = deserialize<Record<string, unknown>, Record<string, unknown>>(
				await res.text()
			);
			if (result.type === 'redirect')
				// the actions answer with a redirect both when they worked and when access was denied
				return result.location.startsWith('/cloud/no-access')
					? { error: 'You do not have permission to do that.' }
					: { error: '' };
			if (result.type === 'success' && result.data?.success !== false) return { error: '' };
			if (result.type === 'error') return { error: 'Something went wrong. Try again.' };
			return {
				error: String(result.data?.message ?? 'Something went wrong. Try again.'),
				partly: result.type === 'success'
			};
		} catch {
			return { error: 'The server could not be reached.' };
		}
	}

	const itemFields = (items: Item[]) =>
		items.flatMap((i): [string, string][] => [
			['path', i.path],
			['isDirectory', String(i.directory)]
		]);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!ask || busy) return;
		busy = true;
		problem = '';
		try {
			let result: { error: string; partly?: boolean };
			let change: Change;
			let done = '';
			const typed = name.trim();
			if (ask.kind === 'create') {
				const at = place;
				result = await post('createFolder', [
					['returnPath', at],
					['name', typed]
				]);
				change = { created: `${at}/${typed}` };
			} else if (ask.kind === 'rename') {
				const { path, directory } = ask.item;
				if (typed === nameOf(path)) return dialog.close();
				const to = path.slice(0, path.lastIndexOf('/') + 1) + typed;
				result = await post('rename', [
					['path', path],
					['newName', typed],
					['isDirectory', String(directory)],
					['returnPath', '/']
				]);
				if (result.error === 'rename failed')
					result.error = 'It could not be renamed. That name may already be taken.';
				change = { renamed: [path, to] };
			} else if (ask.kind === 'move') {
				const { items } = ask;
				if (!place) return void (problem = 'Choose a folder.');
				const to = place;
				result = await post('move', [['dest', to], ...itemFields(items)]);
				change = { moved: { from: items.map((i) => i.path), to } };
				done = `Moved ${count(items)} to ${nameOf(to)}.`;
			} else {
				const { items } = ask;
				result = await post('deleteMany', [['returnPath', '/'], ...itemFields(items)]);
				change = { deleted: items.map((i) => i.path) };
				done = `Deleted ${count(items)}.`;
			}
			if (result.error && !result.partly) return void (problem = result.error);
			dialog.close();
			if (result.error) tell(result.error, true);
			else if (done) tell(done);
			await onchange(result.error ? {} : change);
		} finally {
			busy = false;
		}
	}

	// --- upload ---
	const uploads = new UploadManager();
	let picker: HTMLInputElement;
	let folderPicker: HTMLInputElement;
	let uploadTo = '';

	/** Choose files, or a folder, to upload into `dest`. */
	export function upload(dest: string, folder: boolean) {
		if (demo) return tell('This is sample data, so nothing can be changed.');
		if (uploads.phase !== 'idle' && uploads.phase !== 'error')
			return tell('Wait for the current upload to finish.');
		uploadTo = dest;
		(folder ? folderPicker : picker).click();
	}
	function picked(e: Event, folder: boolean) {
		const input = e.currentTarget as HTMLInputElement;
		if (!input.files?.length) return;
		uploads.start(uploadTo, input.files, folder);
		input.value = '';
	}

	// --- download: ask first so a refusal shows here, then let the browser save the file ---
	let downloadForm: HTMLFormElement;
	let downloadPaths = $state<string[]>([]);
	let asking = false;

	export async function download(paths: string[]) {
		if (demo) return tell('This is sample data, so there is nothing to download.');
		if (asking || !paths.length) return;
		asking = true;
		tell('Preparing the download…');
		downloadPaths = paths;
		try {
			await tick();
			const res = await fetch('/cloud/files/download?check', {
				method: 'POST',
				body: new FormData(downloadForm)
			});
			if (res.ok) downloadForm.submit();
			else if (res.status === 403) {
				const { refused }: { refused: string[] } = await res.json();
				const names = refused.map(nameOf).join(', ');
				tell(`Nothing downloaded. No access to ${names}, or to something inside.`, true);
			} else tell('The download failed.', true);
		} catch {
			tell('The download failed.', true);
		} finally {
			asking = false;
		}
	}
</script>

<div class="stack">
	{#if uploads.phase !== 'idle'}
		<div class="upload"><UploadBlock upload={uploads} /></div>
	{/if}
	{#if notice}
		<p class="notice" class:bad={notice.bad} role={notice.bad ? 'alert' : 'status'}>
			{notice.text}
			<button type="button" class="plain" onclick={() => (notice = null)}>Dismiss</button>
		</p>
	{/if}
	{@render children?.()}
</div>

<dialog bind:this={dialog} aria-labelledby="cab-ask" onclose={() => (ask = null)}>
	{#if ask}
		<form onsubmit={submit}>
			<h2 id="cab-ask">
				{#if ask.kind === 'create'}New folder
				{:else if ask.kind === 'rename'}Rename “{nameOf(ask.item.path)}”
				{:else if ask.kind === 'move'}Move {count(ask.items)}
				{:else}Delete {count(ask.items)}?{/if}
			</h2>
			{#if ask.kind === 'create' || ask.kind === 'rename'}
				<label>
					Name
					<input
						type="text"
						bind:value={name}
						oninput={() => (problem = '')}
						maxlength={ask.kind === 'create' ? 64 : 255}
						autocomplete="off"
						spellcheck="false"
						aria-describedby="cab-problem"
					/>
				</label>
				{#if ask.kind === 'create' && ask.parents.length > 1}
					<label>
						Where
						<select bind:value={place}>
							{#each ask.parents as p (p)}
								<option value={p}
									>{p.split('/').length === 3 ? `${nameOf(p)}, as a new drawer` : nameOf(p)}</option
								>
							{/each}
						</select>
					</label>
				{:else if ask.kind === 'create'}
					<p class="soft">In {place}</p>
				{/if}
			{:else if ask.kind === 'move'}
				<label>
					Find a folder
					<input type="text" bind:value={search} autocomplete="off" spellcheck="false" />
				</label>
				<select size="9" aria-label="Move to" bind:value={place}>
					{#each shown as t (t)}<option value={t}>{t}</option>{/each}
				</select>
				{#if !shown.length}<p class="soft">No folder matches.</p>{/if}
			{:else}
				<p>
					{ask.items.some((i) => i.directory)
						? 'Folders are deleted with everything in them. This cannot be undone.'
						: 'This cannot be undone.'}
				</p>
				{#if ask.items.length > 1}
					<!-- with the folder each is in: they can come from several, and share a name -->
					<p class="soft">
						{ask.items
							.slice(0, 5)
							.map((i) => i.path.split('/').slice(-2).join('/'))
							.join(', ')}{ask.items.length > 5 ? ` and ${ask.items.length - 5} more` : ''}
					</p>
				{/if}
			{/if}
			<p class="problem" id="cab-problem" aria-live="polite">{problem}</p>
			<div class="ends">
				<!-- first in the page, so it has the focus when a delete is confirmed -->
				<button type="button" class="plain" onclick={() => dialog.close()}>Cancel</button>
				<button
					type="submit"
					class="go"
					class:danger={ask.kind === 'delete'}
					disabled={busy || (ask.kind === 'move' ? !place : ask.kind !== 'delete' && !name.trim())}
				>
					{{ create: 'Create', rename: 'Rename', move: 'Move here', delete: 'Delete' }[ask.kind]}
				</button>
			</div>
		</form>
	{/if}
</dialog>

<input type="file" multiple hidden bind:this={picker} onchange={(e) => picked(e, false)} />
<input
	type="file"
	multiple
	webkitdirectory
	hidden
	bind:this={folderPicker}
	onchange={(e) => picked(e, true)}
/>

<!-- a hidden frame, so a late failure cannot navigate away from the cabinet -->
<form
	bind:this={downloadForm}
	method="POST"
	action="/cloud/files/download"
	target="cabinet-download"
	hidden
>
	{#each downloadPaths as path (path)}<input type="hidden" name="path" value={path} />{/each}
</form>
<!-- a saved file never loads a document here, so anything but the blank one is an error -->
<iframe
	name="cabinet-download"
	title="download"
	hidden
	onload={(e) => {
		const frame = e.currentTarget as HTMLIFrameElement;
		if (frame.contentDocument?.URL !== 'about:blank') tell('The download failed.', true);
	}}
></iframe>

<style lang="scss">
	.stack {
		position: absolute;
		left: 50%;
		bottom: 22px;
		z-index: 5;
		translate: -50% 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		width: max-content;
		max-width: calc(100% - 32px);
	}
	.upload,
	.notice {
		box-sizing: border-box;
		margin: 0;
		border-radius: 8px;
		background: #12100e;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
	}
	/* the explorer's progress block, in the cabinet's colours */
	.upload {
		--m-accent: #d9b877;
		--m-danger: #e58a7b;
		--m-ok: #a9c48f;
		--m-text-strong: #f3eee3;
		--m-muted: #a8a194;
		--m-line: #322e28;
		width: 340px;
	}
	.notice {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 6px 8px 6px 16px;
		border: 1px solid #3a342b;
		&.bad {
			border-color: #a8453a;
		}
	}
	dialog {
		margin: auto;
		padding: 22px 24px 18px;
		box-sizing: border-box;
		width: min(440px, calc(100vw - 32px));
		border: 1px solid #3a342b;
		border-radius: 10px;
		background: #171411;
		color: #ded8cb;
		font: inherit;
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
		&::backdrop {
			background: rgba(9, 7, 5, 0.66);
		}
	}
	h2 {
		margin: 0 0 16px;
		font-size: 16px;
		font-weight: 600;
		color: #f3eee3;
		overflow-wrap: anywhere;
	}
	label {
		display: block;
		margin-bottom: 12px;
		font-size: 12px;
		color: #a8a194;
	}
	input[type='text'],
	select {
		display: block;
		box-sizing: border-box;
		width: 100%;
		margin-top: 5px;
		padding: 8px 10px;
		border: 1px solid #3a342b;
		border-radius: 6px;
		background: #0d0b09;
		color: #f3eee3;
		font: inherit;
		font-size: 14px;
	}
	select[size] {
		padding: 4px;
		option {
			padding: 5px 7px;
			border-radius: 4px;
		}
	}
	p {
		margin: 0 0 10px;
	}
	.soft {
		color: #a8a194;
		overflow-wrap: anywhere;
	}
	.problem {
		min-height: 18px;
		margin: 0 0 6px;
		color: #e58a7b;
	}
	.ends {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
	button {
		height: 34px;
		padding: 0 14px;
		border: 0;
		border-radius: 6px;
		font: inherit;
		font-weight: 500;
		cursor: pointer;
	}
	.plain {
		background: none;
		color: #c9c1b2;
		&:hover {
			background: rgba(243, 238, 227, 0.07);
			color: #f3eee3;
		}
	}
	.go {
		background: #d9b877;
		color: #1b1611;
		&:hover {
			background: #e8cb8f;
		}
		&.danger {
			background: #a8453a;
			color: #fff6ee;
			&:hover {
				background: #bb5145;
			}
		}
		&:disabled {
			opacity: 0.45;
			cursor: default;
		}
	}
	button:focus-visible,
	input:focus-visible,
	select:focus-visible {
		outline: 2px solid #d9b877;
		outline-offset: 1px;
	}
</style>
