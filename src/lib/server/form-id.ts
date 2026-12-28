/** A `serial` row id from a form field. Throws a user-presentable message if it cannot be one. */
export function parseId(raw: FormDataEntryValue | null): number {
	const id = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : 0;
	// 2^31 - 1 is the largest `serial`; Postgres errors on anything above it
	if (id < 1 || id > 2147483647) throw new Error('Invalid id');
	return id;
}
