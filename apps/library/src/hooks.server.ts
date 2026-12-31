// While the app runs, a change to library.json (here, or synced from another computer) syncs every
// linked collection on this computer. Only library.json is watched: watching every icon on a NAS is slow
import { watch, type FSWatcher } from 'node:fs';
import { forgetIcons, readConfig, rescan } from '#lib/server/library.ts';
import { syncAll } from '#lib/server/sync.ts';

let timer: ReturnType<typeof setTimeout> | undefined;
let watcher: FSWatcher | undefined;
const resync = () => {
	clearTimeout(timer);
	timer = setTimeout(() => {
		forgetIcons();
		for (const result of syncAll())
			if (result.error)
				console.error(`Couldn't sync ${result.slug}: ${result.error}`);
	}, 1000);
};

export const init = () => {
	const { library } = readConfig();
	if (!library) return;
	watcher?.close();
	try {
		watcher = watch(library, (event, file) => {
			if (file === `library.json`) resync();
		});
	}
	catch (error) {
		console.error(`Can't watch ${library}: ${(error as Error).message}`);
	}
	// Syncing waits for the index, so it doesn't count icons that haven't been found yet as missing
	void rescan().then(resync);
};
