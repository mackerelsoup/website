import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { fixtureIndex } from '../fixtures';

export const load: LayoutServerLoad = ({ params }) => {
	const index = fixtureIndex(params.root);
	if (!index) error(404, 'Try /cloud/cabinet-test/zt, /edge or /empty');
	return { index };
};
