<script lang="ts">
	import { page } from '$app/state';
	import CloudFiles from '$lib/cabinet/CloudFiles.svelte';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
</script>

<svelte:head><title>{data.index.name}</title></svelte:head>

{#key params.root}
	<CloudFiles
		path={[data.index.path, ...data.path].join('/')}
		contents={data.contents}
		canEdit={data.canEdit}
		space={data.space}
		index={data.index}
		loose={data.loose}
		listed={data.listed}
		drawer={page.url.searchParams.get('drawer')}
	/>
{/key}
