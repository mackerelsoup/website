<script lang="ts">
	import CloudFiles from '$lib/cabinet/CloudFiles.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// once there was a list to show, a fault is a message beside it
	let started = $state(false);
	$effect(() => {
		if (!data.contents.error) started = true;
	});
</script>

<svelte:head><title>cloud</title></svelte:head>

{#if data.contents.error && !started}
	<!-- loaded only here, because its styles are for the whole page -->
	{#await import('./components/Scene.svelte') then { default: Scene }}<Scene />{/await}
{:else}
	<CloudFiles
		path={data.path}
		contents={data.contents}
		canEdit={data.canEdit}
		space={data.space}
		request={data.requestState}
	/>
{/if}
