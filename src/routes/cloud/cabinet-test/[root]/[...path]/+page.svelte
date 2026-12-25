<script lang="ts">
	import { page } from '$app/state';
	import Cabinet from '$lib/cabinet/Cabinet.svelte';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
</script>

<svelte:head><title>{data.index.name}, cabinet test</title></svelte:head>

{#key params.root}
	<Cabinet
		index={data.index}
		base="/cloud/cabinet-test/{encodeURIComponent(params.root)}"
		path={data.path}
		loose={data.loose}
		drawer={page.url.searchParams.get('drawer')}
		contents={data.contents}
		canEdit
		demo
		usage="14.2 of 84.9 GB used"
	/>
{/key}
