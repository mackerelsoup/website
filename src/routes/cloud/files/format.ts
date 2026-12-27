/** Pure display helpers for the file pages. */

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	const units = ['KB', 'MB', 'GB', 'TB'];
	let value = bytes / 1024;
	let i = 0;
	while (value >= 1024 && i < units.length - 1) {
		value /= 1024;
		i++;
	}
	return `${value >= 100 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `2h ago` for the last 24h, `Dec 3` otherwise. `now` is injectable for tests. */
export function formatModified(lastmod: string, now = Date.now()): string {
	const t = new Date(lastmod).getTime();
	if (Number.isNaN(t)) return '—';
	const diff = now - t;
	if (diff >= 0 && diff < 60_000) return 'just now';
	if (diff >= 0 && diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
	if (diff >= 0 && diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
	const d = new Date(t);
	return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatDuration(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return '—';
	if (seconds < 60) return `${Math.ceil(seconds)}s`;
	const m = Math.floor(seconds / 60);
	return m < 60 ? `${m}m ${Math.round(seconds % 60)}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|avif|bmp|svg)$/i;
export const isImage = (name: string) => IMAGE_EXT.test(name);

// The `n` nearest images on each side of `cursor`, skipping non-images, nearest first (prev then next).
export function neighborImages<T extends { type: string; basename: string }>(
	rows: T[],
	cursor: number,
	n = 2
): T[] {
	const pick = (step: number) => {
		const out: T[] = [];
		for (let i = cursor + step; i >= 0 && i < rows.length && out.length < n; i += step) {
			if (rows[i].type === 'file' && isImage(rows[i].basename)) out.push(rows[i]);
		}
		return out;
	};
	return [...pick(-1), ...pick(1)];
}
