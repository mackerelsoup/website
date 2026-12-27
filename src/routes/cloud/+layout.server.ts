import type { LayoutServerLoad } from './$types';

/** Uploads are tied to whoever starts them, so the page has to know who that is. */
export const load: LayoutServerLoad = ({ locals }) => ({
	login: locals.tailscaleIdentity?.login ?? ''
});
