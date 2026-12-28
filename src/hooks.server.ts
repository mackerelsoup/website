import type { Handle } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { isAdminRoute, isValidAdminAuth } from '$lib/server/admin-auth';
import '$lib/server/disk-space';

export const handle: Handle = async ({ event, resolve }) => {
	// Admin dashboard: its own Basic-auth credentials, separate from Tailscale identity.
	if (
		// route.id is the route SvelteKit resolved (after percent-decoding), so /cloud/%61dmin can't slip past.
		isAdminRoute(event.route.id ?? '') &&
		!isValidAdminAuth(
			event.request.headers.get('Authorization'),
			env.ADMIN_USERNAME,
			env.ADMIN_PASSWORD
		)
	) {
		return new Response('Unauthorized', {
			status: 401,
			headers: { 'WWW-Authenticate': 'Basic realm="admin", charset="UTF-8"' }
		});
	}

	const tailscaleUser = event.request.headers.get('Tailscale-User-Login');
	const tailscaleName = event.request.headers.get('Tailscale-User-Name');

	if (tailscaleUser) {
		event.locals.tailscaleIdentity = {
			login: tailscaleUser,
			name: tailscaleName
		};
	} else if (dev) {
		event.locals.tailscaleIdentity = {
			login: 'mackerelsoup@github',
			name: 'fucking billy'
		};
	}

	return resolve(event);
};
