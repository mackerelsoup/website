<script lang="ts">
	let { d, size = 16, width = 1.2 }: { d: string; size?: number; width?: number } = $props();
</script>

<svg
	aria-hidden="true"
	width={size}
	height={size}
	viewBox="0 0 16 16"
	fill="none"
	stroke="currentColor"
	stroke-width={width}
	stroke-linecap="round"
	stroke-linejoin="round"><path {d} /></svg
>

<style>
	svg {
		display: block;
		flex: none;
	}
</style>
