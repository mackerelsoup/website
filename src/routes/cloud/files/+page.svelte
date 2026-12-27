<script lang="ts">
	import CloudFiles from '$lib/cabinet/CloudFiles.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.path}</title></svelte:head>

<CloudFiles path={data.path} contents={data.contents} canEdit={data.canEdit} space={data.space} />
