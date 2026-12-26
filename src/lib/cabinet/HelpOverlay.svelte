<script lang="ts">
	let { canEdit, onclose }: { canEdit: boolean; onclose: () => void } = $props();

	const keys: [string, string, boolean][] = [
		['j / k, ↑ / ↓', 'move up / down', false],
		['shift + j / k, ↑ / ↓', 'extend the selection', false],
		['l, o, Enter', 'open', false],
		['h, Backspace', 'up one folder', false],
		['/', 'search', false],
		['space', 'tick', false],
		['a', 'select all', false],
		['s', 'download', false],
		['y', 'copy link to file', false],
		['u / shift + u', 'upload files / folder', true],
		['p', 'pause / resume upload', true],
		['n', 'new folder', true],
		['r, F2', 'rename', true],
		['d, Delete', 'delete (asks first)', true],
		['esc', 'step back', false],
		['?', 'this help', false]
	];
	let closeBtn: HTMLButtonElement | undefined = $state();
	$effect(() => closeBtn?.focus());
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="scrim" role="presentation" onclick={onclose}>
	<div
		class="dialog"
		role="dialog"
		aria-modal="true"
		aria-label="Keyboard shortcuts"
		tabindex="-1"
		onclick={(e) => e.stopPropagation()}
	>
		<div class="head">
			<strong>Keys</strong><button
				bind:this={closeBtn}
				type="button"
				onclick={onclose}
				aria-label="close help">✕</button
			>
		</div>
		<dl>
			{#each keys.filter(([, , edit]) => canEdit || !edit) as [key, what] (key)}
				<dt>{key}</dt>
				<dd>{what}</dd>
			{/each}
		</dl>
	</div>
</div>

<style lang="scss">
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: rgb(0 0 0 / 0.6);
		display: grid;
		place-items: center;
		padding: 16px;
	}
	.dialog {
		background: #241f1b;
		border: 1px solid #3a342b;
		border-radius: 12px;
		padding: 14px 18px;
		max-width: 460px;
		width: 100%;
		max-height: 90vh;
		overflow: auto;
	}
	.head {
		display: flex;
		justify-content: space-between;
		color: #f3eee3;
		margin-bottom: 8px;
		button {
			background: none;
			border: 0;
			color: #b3ab9c;
			font: inherit;
			cursor: pointer;
		}
	}
	dl {
		margin: 0;
		display: grid;
		grid-template-columns: 160px 1fr;
		row-gap: 5px;
	}
	dt {
		color: #d9b877;
	}
	dd {
		margin: 0;
		color: #b3ab9c;
	}
</style>
