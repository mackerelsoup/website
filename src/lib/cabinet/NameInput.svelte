<script lang="ts">
	import { untrack } from 'svelte';
	import type { Files } from './files.svelte';

	let { files, label = 'Name' }: { files: Files; label?: string } = $props();

	/** Once, not on every letter. Select the name, but leave the extension out, as file managers do. */
	function start(input: HTMLInputElement) {
		const { edit } = files;
		if (!edit) return;
		input.focus({ preventScroll: true });
		input.scrollIntoView({ block: 'nearest' });
		const dot = 'item' in edit && !edit.item.directory ? edit.value.lastIndexOf('.') : -1;
		input.setSelectionRange(0, dot > 0 ? dot : edit.value.length);
	}
</script>

{#if files.edit}
	<input
		class="name"
		type="text"
		{@attach (el) => untrack(() => start(el as HTMLInputElement))}
		value={files.edit.value}
		oninput={(e) => {
			if (!files.edit) return;
			files.edit.value = e.currentTarget.value;
			files.edit.problem = '';
		}}
		onkeydown={(e) => {
			e.stopPropagation();
			if (e.key === 'Enter') {
				e.preventDefault();
				files.save();
			} else if (e.key === 'Escape') files.edit = null;
		}}
		maxlength={'item' in files.edit ? 255 : 64}
		autocomplete="off"
		spellcheck="false"
		aria-label={label}
		aria-invalid={!!files.edit.problem}
	/>
{/if}
