<script lang="ts">
	import { formatBytes, formatDuration } from '../../routes/cloud/files/format';
	import type { UploadFile } from '../../routes/cloud/files/upload.svelte';
	import { uploads } from '../../routes/cloud/files/upload.svelte';
	import Icon from './Icon.svelte';
	import { ICONS } from './icons';
	import { nameOf } from './model';

	let { pop = false }: { /** The files open above the line, not under it. */ pop?: boolean } =
		$props();

	let open = $state(false);
	const total = $derived(uploads.files.length);
	const sending = $derived(uploads.files.some((f) => f.state === 'saving'));
	const title = $derived(
		uploads.left
			? `${uploads.paused ? 'Paused' : 'Uploading'} ${Math.min(total, total - uploads.left + 1)} of ${total} to ${nameOf(uploads.dest)}`
			: `${total - uploads.failed - uploads.skipped} uploaded, ${uploads.skipped ? `${uploads.skipped} skipped, ` : ''}${uploads.failed} failed`
	);
	const stateOf = (f: UploadFile) =>
		f.state === 'sending'
			? `${Math.round(f.sent * 100)}%`
			: {
					waiting: 'Waiting',
					saving: 'Saving',
					done: 'Done',
					skipped: 'Skipped',
					failed: 'Failed'
				}[f.state];
</script>

<div class="up" class:wide={pop}>
	<div class="head">
		<button type="button" class="line" aria-expanded={open} onclick={() => (open = !open)}>
			<span class="cut">{title}</span>
			<span class="turn" class:open><Icon d={ICONS.fold} size={14} width={1.5} /></span>
		</button>
		{#if uploads.left && !pop}{@render ends()}{/if}
		{#if !uploads.left && !pop}{@render dismiss()}{/if}
	</div>
	<div
		class="bar"
		role="progressbar"
		aria-label="Upload"
		aria-valuenow={uploads.percent}
		aria-valuemin="0"
		aria-valuemax="100"
	>
		<div style:width="{uploads.percent}%"></div>
	</div>
	{#if pop}{#if uploads.left}{@render ends()}{:else}{@render dismiss()}{/if}{/if}
	{#if open}
		<ul class="scroll" class:pop>
			{#if uploads.left && uploads.speed}
				<li class="soft">
					<span class="cut">{formatBytes(uploads.speed)}/s</span>
					{#if uploads.eta !== null}<span>about {formatDuration(uploads.eta)} left</span>{/if}
				</li>
			{/if}
			{#each uploads.files as f, i (i)}
				<li class:soft={f.state === 'done' || f.state === 'skipped'}>
					<span class="cut" title={f.name}>{f.name}</span>
					{#if f.state === 'failed'}
						<button
							type="button"
							class="txt gold"
							aria-label="Retry {f.name}"
							onclick={() => uploads.retry(f)}>Retry</button
						>
					{/if}
					<span class="state" class:problem={f.state === 'failed'} title={f.problem || undefined}
						>{stateOf(f)}</span
					>
				</li>
			{/each}
		</ul>
	{/if}
</div>

{#snippet ends()}
	<button
		type="button"
		class="txt"
		disabled={sending && !uploads.paused}
		onclick={() => (uploads.paused ? uploads.resume() : uploads.pause())}
		>{uploads.paused ? 'Resume' : 'Pause'}</button
	>
	<button type="button" class="txt" onclick={() => uploads.stop()}>Stop</button>
{/snippet}
{#snippet dismiss()}
	<button type="button" class="txt" onclick={() => uploads.stop()}>Dismiss</button>
{/snippet}

<style lang="scss">
	.up {
		padding: 2px 12px 10px 24px;
		&.wide {
			display: flex;
			align-items: center;
			gap: 6px;
			padding: 0;
			font-size: 13px;
			.bar {
				width: 140px;
				margin: 0 8px;
			}
		}
	}
	.head {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.line {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		height: 40px;
		padding: 0;
		border: 0;
		background: none;
		color: #ded8cb;
		font: inherit;
		text-align: left;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		.cut {
			flex: 1;
		}
	}
	.turn.open {
		transform: rotate(180deg);
	}
	.bar {
		height: 2px;
		margin-right: 12px;
		background: #322e28;
		div {
			height: 2px;
			background: #d9b877;
			transition: width 200ms linear;
		}
	}
	ul {
		max-height: 264px;
		margin: 8px 12px 0 0;
		padding: 0;
		list-style: none;
		&.pop {
			right: 24px;
			bottom: 56px;
			width: 340px;
			box-sizing: border-box;
			margin: 0;
			padding: 10px 18px;
		}
	}
	li {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 32px;
		color: #ded8cb;
		font-variant-numeric: tabular-nums;
		.cut {
			flex: 1;
		}
		.state {
			color: #8c867b;
			&.problem {
				color: #e39a83;
			}
		}
		&.soft {
			color: #8c867b;
		}
	}
	@media (max-width: 759px) {
		.line {
			height: 48px;
			font-size: 14px;
		}
	}
</style>
