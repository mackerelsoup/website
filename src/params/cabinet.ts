import type { ParamMatcher } from '@sveltejs/kit';
import { RESERVED } from '$lib/cabinet/model';

/** Without this, `/cloud/files/anything` would open a cabinet called "files". */
export const match = ((name: string) => !RESERVED.includes(name)) satisfies ParamMatcher;
