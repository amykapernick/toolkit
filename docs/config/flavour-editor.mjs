// Dev server only: lets the flavour editor save flavours.json and rebuild the stylesheets
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateFlavours } from '@amykapernick/tokens';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const root = path(`../../`);
const file = path(`../../packages/tokens/src/flavours.json`);
const build = path(`../../packages/tokens/src/build.js`);

const readBody = async (request) => {
	let body = ``;
	for await (const chunk of request) {
		body += chunk;
		if (body.length > 200_000) throw new Error(`Too big to be flavours`);
	}
	return JSON.parse(body);
};

// A page on another site could send this too, so it has to come from the editor's own origin
const sameOrigin = ({ headers }) => headers.origin === `http://${headers.host}` && headers[`content-type`] === `application/json`;

const save = ({ flavours, loaded }) => {
	if (JSON.stringify(JSON.parse(readFileSync(file, `utf8`))) !== JSON.stringify(loaded)) {
		return [409, { problems: [`flavours.json changed since this page read it. Reload, then make the change again`] }];
	}
	const problems = validateFlavours(flavours);
	if (problems.length) return [422, { problems }];
	writeFileSync(file, `${JSON.stringify(flavours, null, `\t`)}\n`);
	execFileSync(process.execPath, [build]);
	return [200, {}];
};

const respond = async (request) => {
	if (request.method === `GET` && request.url === `/log`) return [200, { diff: execFileSync(`git`, [`diff`, `--`, file], { cwd: root, encoding: `utf8` }) }];
	// From disk, so an edit made by hand isn't overwritten by a stale page
	if (request.method === `GET`) return [200, JSON.parse(readFileSync(file, `utf8`))];
	if (request.method !== `PUT`) return [405, { problems: [`Use GET or PUT`] }];
	if (!sameOrigin(request)) return [403, { problems: [`Only the editor can save`] }];
	return save(await readBody(request));
};

export default () => ({
	name: `flavour-editor`,
	apply: `serve`,
	configureServer(server) {
		server.middlewares.use(`/__flavours`, async (request, response) => {
			const [status, body] = await respond(request).catch((error) => [400, { problems: [error.message] }]);
			response.writeHead(status, { 'content-type': `application/json` });
			response.end(JSON.stringify(body));
		});
	},
	// The editor already shows its own edits, and reloading would lose its place. Other pages are fresh
	// the next time they load
	hotUpdate({ file: changed }) {
		if (!changed.includes(`/packages/tokens/`)) return;
		this.environment.moduleGraph.invalidateAll();
		return [];
	},
});
