<script lang="ts">
	import { page } from '$app/state';
	import Cabinet from '$lib/cabinet/Cabinet.svelte';
	import { cabinetHref } from '$lib/cabinet/model';
	import { formatBytes } from '../../files/format';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
</script>

<svelte:head><title>{data.index.name}</title></svelte:head>

{#key params.root}
	<Cabinet
		index={data.index}
		base={cabinetHref('/cloud', [params.root])}
		path={data.path}
		loose={data.loose}
		drawer={page.url.searchParams.get('drawer')}
		contents={data.contents}
		canEdit={data.canEdit}
		usage={data.space
			? `${formatBytes(data.space.used)} of ${formatBytes(data.space.total)} used`
			: ''}
	/>
{/key}
