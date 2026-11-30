// Every result of a Notion database query, across pages. From workshop_api and kaperscrewe_api.
// Works with any client that has a query function, so it isn't tied to an SDK version:
//   const pages = await queryAll((cursor) => notion.databases.query({ database_id, start_cursor: cursor }));
type Page<T> = { results: T[]; has_more: boolean; next_cursor: string | null };

export const queryAll = async <T>(query: (cursor?: string) => Promise<Page<T>>): Promise<T[]> => {
	const results: T[] = [];
	let cursor: string | undefined;
	do {
		const page = await query(cursor);
		results.push(...page.results);
		cursor = page.has_more ? page.next_cursor ?? undefined : undefined;
	} while (cursor);
	return results;
};
