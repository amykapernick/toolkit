#!/usr/bin/env node
// a11y-manual-checks <files…>   lists the manual checks those files need
// a11y-manual-checks --pr       comments them on the pull request, and sets a commit status (GitHub Actions)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { checks, comment, detect, marker, remaining } from '../src/manual.js';

const source = /\.(astro|svelte|vue|jsx|tsx|html|njk|css|scss|js|ts|mjs)$/;
const read = (paths) => paths.filter((path) => source.test(path) && existsSync(path)).map((path) => ({ path, content: readFileSync(path, `utf8`) }));

const api = async (path, method = `GET`, body) => {
	const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
		method,
		headers: { 'authorization': `Bearer ${process.env.GITHUB_TOKEN}`, 'accept': `application/vnd.github+json`, 'content-type': `application/json` },
		body: body && JSON.stringify(body),
	});
	if (!response.ok) throw new Error(`GitHub ${method} ${path}: ${response.status} ${await response.text()}`);
	return response.status === 204 ? null : response.json();
};

/** Only a comment from this workflow counts, so nobody can write their own ticked one */
const ours = ({ user, body }) => user?.login === `github-actions[bot]` && body?.includes(marker);

const setStatus = (sha, left, total) => api(`/statuses/${sha}`, `POST`, {
	context: `a11y-manual-checks`,
	state: left ? `pending` : `success`,
	description: total ? `${total - left} of ${total} done` : `Nothing to check by hand`,
});

const pullRequest = async () => {
	const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, `utf8`));

	// Someone ticked a box
	if (event.comment) {
		if (!event.issue?.pull_request || !ours(event.comment)) return;
		const { head } = await api(`/pulls/${event.issue.number}`);
		await setStatus(head.sha, remaining(event.comment.body), event.comment.body.match(/^- \[/gm)?.length ?? 0);
		return;
	}

	const { number, pull_request: { base, head } } = event;
	const changed = execFileSync(`git`, [`diff`, `--name-only`, `--diff-filter=d`, `${base.sha}...${head.sha}`], { encoding: `utf8` }).split(`\n`).filter(Boolean);
	const found = detect(read(changed));

	let existing;
	for (let page = 1; !existing; page += 1) {
		const batch = await api(`/issues/${number}/comments?per_page=100&page=${page}`);
		existing = batch.find(ours);
		if (batch.length < 100) break;
	}

	const body = comment(found, existing?.body);
	if (existing) await api(`/issues/comments/${existing.id}`, `PATCH`, { body });
	else if (found.length) await api(`/issues/${number}/comments`, `POST`, { body });
	await setStatus(head.sha, remaining(body), found.length);
};

if (process.argv[2] === `--pr`) {
	await pullRequest();
}
else {
	const paths = process.argv.slice(2);
	if (!paths.length) {
		console.log(`Usage: a11y-manual-checks <files…>\n\nLooks for: ${checks.map(({ id }) => id).join(`, `)}`);
		process.exitCode = 1;
	}
	else console.log(detect(read(paths)).map(({ label, section, files }) => `- [ ] ${section}: ${label}\n      ${files.join(`, `)}`).join(`\n`) || `Nothing to check by hand`);
}
