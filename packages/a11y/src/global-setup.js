// Runs once the server is up and before the specs load: find the pages and save them for every worker
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { cacheKey } from './options.js';
import { selectPages } from './site.js';

export default async ({ metadata }) => {
	const options = metadata.a11y;
	const { pages, summary } = await selectPages(options);

	console.log(`[a11y] ${pages.length} pages from ${options.baseURL}`);
	summary.forEach((line) => console.log(`[a11y] ${line}`));

	mkdirSync(dirname(options.cacheFile), { recursive: true });
	writeFileSync(options.cacheFile, JSON.stringify({ key: cacheKey(options), pages }, null, `\t`));
};
