import type { Style } from './svg.ts';
import { browser } from '$app/env';

// How icons look when copied, dragged or downloaded. Kept between visits
const saved = !browser
	? null
	: JSON.parse(localStorage.getItem(`exportStyle`) ?? `null`);

export const exportStyle: Style = $state(
	saved ?? { colour: `currentColor`, stroke: ``, size: `` }
);

export const saveStyle = () =>
	localStorage.setItem(`exportStyle`, JSON.stringify(exportStyle));

export const iconUrl = (id: string) =>
	`/icon/${id}?${Object.entries(exportStyle)
		.map(([key, value]) => `${key}=${encodeURIComponent(value ?? ``)}`)
		.join(`&`)}`;
