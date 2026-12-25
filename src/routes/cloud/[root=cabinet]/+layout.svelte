<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let { children } = $props();

	// the cabinet needs room; below 900px the same folder opens in the explorer
	onMount(() => {
		const narrow = matchMedia('(max-width: 899px)');
		const leave = () => {
			if (!narrow.matches) return;
			const path = ['/cloud', page.params.root, page.params.path].filter(Boolean).join('/');
			goto(`/cloud/files?path=${encodeURIComponent(path)}`, { replaceState: true });
		};
		leave();
		narrow.addEventListener('change', leave);
		return () => narrow.removeEventListener('change', leave);
	});
</script>

<div>{@render children()}</div>

<style>
	@media (max-width: 899px) {
		div {
			visibility: hidden;
		}
	}
</style>
