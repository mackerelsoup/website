<script lang="ts">
	import type { Files } from './files.svelte';

	let { files, pending }: { files: Files; pending: boolean } = $props();

	let name = $state('');
	let problem = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (busy) return;
		busy = true;
		problem = await files.request(name);
		busy = false;
	}
</script>

{#if pending}
	<p role="status">Your folder request is waiting for approval.</p>
{:else}
	<form onsubmit={submit}>
		<label for="folder-request">You have no folder of your own yet.</label>
		<div>
			<input
				id="folder-request"
				class="name"
				bind:value={name}
				oninput={() => (problem = '')}
				placeholder="Folder name"
				maxlength="64"
				required
				autocomplete="off"
				aria-describedby="folder-problem"
			/>
			<button type="submit" class="txt gold" disabled={busy}>Request it</button>
		</div>
		<span id="folder-problem" class="problem" role="status">{problem}</span>
	</form>
{/if}

<style lang="scss">
	p,
	form {
		margin: 8px 0 4px;
		color: #b3ab9c;
	}
	div {
		display: flex;
		align-items: center;
		gap: 4px;
		max-width: 420px;
		margin-top: 6px;
	}
</style>
