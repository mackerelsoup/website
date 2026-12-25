<script lang="ts">
	import { beforeNavigate, goto, preloadData } from '$app/navigation';
	import { cabinetFor } from '$lib/cabinet/model';

	let { children } = $props();

	const FADE = 300;
	let leaving = $state(false);

	// Opening a folder in /cloud goes to its file cabinet instead. Back and forward are left alone,
	// and so are narrow screens, where the cabinet itself sends people here.
	beforeNavigate((nav) => {
		if (nav.type !== 'link' && nav.type !== 'goto') return;
		if (nav.to?.url.pathname !== '/cloud/files') return;
		if (nav.from?.url.searchParams.get('path') !== '/cloud') return;
		const href = cabinetFor(nav.to.url.searchParams.get('path') ?? '');
		if (!href || matchMedia('(max-width: 899px)').matches) return;
		nav.cancel();
		if (!leaving) enter(href);
	});

	async function enter(href: string) {
		leaving = true;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		await Promise.all([
			preloadData(href).catch(() => {}),
			new Promise((r) => setTimeout(r, still ? 0 : FADE))
		]);
		await goto(href);
		leaving = false;
	}
</script>

{@render children()}
{#if leaving}<div class="fade" style:animation-duration="{FADE}ms"></div>{/if}

<style>
	/* to the cabinet's own background, which is what appears next */
	.fade {
		position: fixed;
		inset: 0;
		z-index: 1000;
		background: #0d0b09;
		animation: fade ease both;
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
</style>
