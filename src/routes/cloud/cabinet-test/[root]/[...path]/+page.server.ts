import type { PageServerLoad } from './$types';
import type { Contents } from '$lib/cabinet/model';
import { fixtureEntries } from '../../fixtures';

export const load: PageServerLoad = ({ params, url }) => {
	const path = params.path ? params.path.split('/') : [];
	const loose = url.searchParams.has('loose');
	const entries = path.length > 1 || loose ? fixtureEntries(params.root, path, loose) : [];
	const contents: Contents = entries ? { entries } : { error: true };
	// ?slow holds the answer back, to look at the loading state
	const slow = url.searchParams.has('slow');
	return {
		path,
		loose,
		contents: slow ? new Promise<Contents>((r) => setTimeout(() => r(contents), 3000)) : contents
	};
};
