/** Outlines on a 16 by 16 grid, from the v21 design. */
const doc = 'M4 1.8h5.2L12.4 5v9.2H4zM9.2 1.8V5h3.2';
const text = `${doc}M6 8h4.2M6 10.6h4.2`;
const sheet = `${doc}M6 7.8h4.4v3.8H6zM6 9.7h4.4M8.2 7.8v3.8`;

export const ICONS = {
	folder: 'M1.8 12.8V3.4h4l1.4 1.6h7v7.8z',
	newFolder: 'M1.8 12.8V3.4h4l1.4 1.6h7v7.8zM8 7.2v3.6M6.2 9h3.6',
	upload: 'M8 10.4V2.6M5 5.4l3-3 3 3M2.6 10.4v3h10.8v-3',
	uploadFolder: 'M1.8 12.8V3.4h4l1.4 1.6h7v7.8zM8 11V7.4M6.3 9L8 7.3 9.7 9',
	drawer: 'M2 2.6h12v10.8H2zM2 8h12M6.6 5.3h2.8M6.6 10.7h2.8',
	cabinet: 'M3 1.8h10v12.4H3zM3 5.9h10M3 10.1h10M7 3.9h2M7 8h2M7 12.2h2',
	list: 'M2.4 4h11.2M2.4 8h11.2M2.4 12h11.2',
	pen: 'M2.8 13.2l.7-3L11 2.7l2.3 2.3-7.5 7.5zM9.6 4.1l2.3 2.3',
	move: 'M1.8 12.8V3.4h4l1.4 1.6h7v7.8zM5.4 9h5M8.6 7.2L10.4 9l-1.8 1.8',
	link: 'M6.7 9.3l2.6-2.6M7.4 4.9l1.3-1.3a2.6 2.6 0 013.7 3.7l-1.3 1.3M8.6 11.1l-1.3 1.3a2.6 2.6 0 01-3.7-3.7l1.3-1.3',
	down: 'M8 2.6v7.8M5 7.6l3 3 3-3M2.6 10.4v3h10.8v-3',
	bin: 'M2.8 4.4h10.4M6.2 4.4V2.6h3.6v1.8M4 4.4l.7 9h6.6l.7-9M6.7 7v3.8M9.3 7v3.8',
	eye: 'M1.6 8S4 3.8 8 3.8 14.4 8 14.4 8 12 12.2 8 12.2 1.6 8 1.6 8zM8 9.7a1.7 1.7 0 100-3.4 1.7 1.7 0 000 3.4z',
	plus: 'M8 2.8v10.4M2.8 8h10.4',
	expand: 'M9.6 2.8h3.6v3.6M13.2 2.8L9 7M6.4 13.2H2.8V9.6M2.8 13.2L7 9',
	back: 'M10 3L5 8l5 5',
	forward: 'M6 3l5 5-5 5',
	chevron: 'M4 6.2L8 10l4-3.8',
	fold: 'M4 10l4-4 4 4',
	tick: 'M3.5 8.4l3 3 6-6.6'
};

/** By `kindOf`. Kinds that are not here look like a text file. */
const KINDS: Record<string, string> = {
	Cabinet: ICONS.cabinet,
	Folder: ICONS.folder,
	PDF: `${doc}M6 8h4.2M6 10.6h2.6`,
	Sheet: sheet,
	Table: sheet,
	Photo: 'M2 3h12v10H2zM2 11l3.4-3.4 2.8 2.8 2-2L14 11.6M10.6 5.9h.01',
	Video: 'M2 3.4h12v9.2H2zM6.8 6v4l3.4-2z',
	Archive: `${doc}M7 5.4v1M7 8v1M7 10.6v1.4`
};
export const iconOf = (kind: string) => KINDS[kind] ?? text;
