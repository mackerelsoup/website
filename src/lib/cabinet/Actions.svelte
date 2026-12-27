<script lang="ts">
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import { uploads } from '../../routes/cloud/files/upload.svelte';
	import { count, type Files, type Item } from './files.svelte';
	import { nameOf } from './model';
	import type { ConflictChoice } from '$lib/upload-conflict';

	let {
		files,
		targets
	}: {
		files: Files;
		/** Storage paths the items can be moved to. */
		targets: (items: Item[]) => string[];
	} = $props();

	type Ask =
		| { kind: 'rename'; item: Item }
		| { kind: 'move'; items: Item[]; targets: string[] }
		| { kind: 'upload'; dest: string; files: File[]; clashes: string[] };

	let dialog: HTMLDialogElement;
	let ask = $state<Ask | null>(null);
	let name = $state('');
	let place = $state('');
	let search = $state('');
	let problem = $state('');
	let busy = $state(false);

	const shown = $derived(
		ask?.kind === 'move'
			? ask.targets.filter((t) => t.toLowerCase().includes(search.trim().toLowerCase()))
			: []
	);
	async function start(next: Ask) {
		ask = next;
		problem = search = '';
		name = next.kind === 'rename' ? nameOf(next.item.path) : '';
		place = '';
		await tick();
		dialog.showModal();
		const input = dialog.querySelector<HTMLInputElement>('input');
		input?.focus();
		if (next.kind !== 'rename' || !input) return;
		// leave the extension out, as file managers do
		const dot = next.item.directory ? -1 : name.lastIndexOf('.');
		input.setSelectionRange(0, dot > 0 ? dot : name.length);
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!ask || busy || ask.kind === 'upload') return;
		const typed = name.trim();
		if (ask.kind === 'rename' && typed === nameOf(ask.item.path)) return dialog.close();
		busy = true;
		problem =
			ask.kind === 'rename'
				? await files.rename(ask.item, typed)
				: await files.move(ask.items, place);
		busy = false;
		if (!problem) dialog.close();
	}

	// --- upload ---
	let picker: HTMLInputElement;
	let folderPicker: HTMLInputElement;
	let uploadTo = '';

	/** Choose files, or a folder, to upload into `dest`. */
	function upload(dest: string, folder: boolean) {
		if (uploads.left) return files.tell('Wait for the current upload to finish.');
		uploadTo = dest;
		(folder ? folderPicker : picker).click();
	}
	async function picked(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const chosen = input.files ? [...input.files] : [];
		input.value = '';
		if (!chosen.length) return;
		const dest = uploadTo;
		const names = chosen.map((f) => f.webkitRelativePath || f.name);
		let res: Response;
		try {
			res = await fetch('/cloud/files/upload/check', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ destPath: dest, filenames: names })
			});
		} catch {
			return files.tell('The server could not be reached.', true);
		}
		if (res.status === 403) return files.tell('No permission to add files here.', true);
		if (!res.ok) return files.tell('The server refused the upload.', true);
		const { clashes }: { clashes: string[] } = await res.json();
		if (!clashes.length) {
			uploads.start(dest, chosen, page.data.login, 'skip');
			return;
		}
		if (uploads.left) return files.tell('Wait for the current upload to finish.');
		await start({ kind: 'upload', dest, files: chosen, clashes });
	}

	function chooseUpload(conflict: ConflictChoice) {
		if (ask?.kind !== 'upload') return;
		const { dest, files: chosen } = ask;
		dialog.close();
		uploads.start(dest, chosen, page.data.login, conflict);
	}

	// --- download: ask first so a refusal shows here, then let the browser save the file ---
	let downloadForm: HTMLFormElement;
	let downloadPaths = $state<string[]>([]);
	let asking = false;

	async function download(paths: string[]) {
		if (asking || !paths.length) return;
		asking = true;
		files.tell('Preparing the download…');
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
				files.tell(`Nothing downloaded. No access to ${names}, or to something inside.`, true);
			} else files.tell('The download failed.', true);
		} catch {
			files.tell('The download failed.', true);
		} finally {
			asking = false;
		}
	}

	// svelte-ignore state_referenced_locally
	files.tools = {
		upload,
		download,
		rename: (item) => start({ kind: 'rename', item }),
		move: (items) => start({ kind: 'move', items, targets: targets(items) })
	};
</script>

<dialog bind:this={dialog} aria-labelledby="cab-ask" onclose={() => (ask = null)}>
	{#if ask}
		<form onsubmit={submit}>
			<h2 id="cab-ask">
				{#if ask.kind === 'rename'}Rename “{nameOf(ask.item.path)}”
				{:else if ask.kind === 'move'}Move {ask.items.length === 1
						? `“${count(ask.items)}”`
						: count(ask.items)}
				{:else}Files already exist{/if}
			</h2>
			{#if ask.kind === 'rename'}
				<label>
					Name
					<input
						type="text"
						bind:value={name}
						oninput={() => (problem = '')}
						maxlength="255"
						autocomplete="off"
						spellcheck="false"
						aria-describedby="cab-problem"
					/>
				</label>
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
					{#if ask.clashes.length === 1}“{nameOf(ask.clashes[0])}” already exists in this
						folder.
					{:else}{ask.clashes.length} files already exist in this folder.{/if}
				</p>
				<p class="soft">Choose what to do with the files you are adding.</p>
			{/if}
			<p class="problem" id="cab-problem" aria-live="polite">{problem}</p>
			<div class="ends">
				{#if ask.kind === 'upload'}
					<button type="button" class="plain" onclick={() => dialog.close()}>Cancel</button>
					<button type="button" class="plain" onclick={() => chooseUpload('skip')}>Skip</button>
					<button type="button" class="plain" onclick={() => chooseUpload('keep-both')}
						>Keep both</button
					>
					<button type="button" class="go" onclick={() => chooseUpload('overwrite')}
						>Overwrite</button
					>
				{:else}
					<button type="button" class="plain" onclick={() => dialog.close()}>Cancel</button>
					<button
						type="submit"
						class="go"
						disabled={busy || (ask.kind === 'move' ? !place : !name.trim())}
						>{ask.kind === 'move' ? 'Move here' : 'Rename'}</button
					>
				{/if}
			</div>
		</form>
	{/if}
</dialog>

<input type="file" multiple hidden bind:this={picker} onchange={picked} />
<input type="file" multiple webkitdirectory hidden bind:this={folderPicker} onchange={picked} />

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
		if (frame.contentDocument?.URL !== 'about:blank') files.tell('The download failed.', true);
	}}
></iframe>

<style lang="scss">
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
