// Dev server only: lets the flavour editor save flavours.json and rebuild the stylesheets
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateFlavours } from '@amykapernick/tokens';

const file = fileURLToPath(new URL(`../packages/tokens/src/flavours.json`, import.meta.url));
const build = fileURLToPath(new URL(`../packages/tokens/src/build.js`, import.meta.url));

const readBody = async (request) => {
	let body = ``;
	for await (const chunk of request) {
		body += chunk;
		if (body.length > 200_000) throw new Error(`Too big to be flavours`);
	}
	return body;
};

// A page on another site could send this too, so it has to come from the editor's own origin
const sameOrigin = ({ headers }) => headers.origin === `http://${headers.host}` && headers[`content-type`] === `application/json`;

export default function flavourEditor() {
	return {
		name: `flavour-editor`,
		apply: `serve`,
		configureServer(server) {
			server.middlewares.use(`/__flavours`, async (request, response) => {
				const reply = (status, body) => {
					response.writeHead(status, { 'content-type': `application/json` });
					response.end(JSON.stringify(body));
				};
				try {
					// From disk, so an edit made by hand isn't overwritten by a stale page
					if (request.method === `GET`) return reply(200, JSON.parse(readFileSync(file, `utf8`)));
					if (request.method !== `PUT`) return reply(405, { problems: [`Use GET or PUT`] });
					if (!sameOrigin(request)) return reply(403, { problems: [`Only the editor can save`] });
					const { flavours, loaded } = JSON.parse(await readBody(request));
					const current = readFileSync(file, `utf8`);
					if (JSON.stringify(JSON.parse(current)) !== JSON.stringify(loaded)) {
						return reply(409, { problems: [`flavours.json changed since this page loaded. Reload, then make the change again`] });
					}
					const problems = validateFlavours(flavours);
					if (problems.length) return reply(422, { problems });
					writeFileSync(file, `${JSON.stringify(flavours, null, `\t`)}\n`);
					execFileSync(process.execPath, [build]);
					return reply(200, { saved: true });
				}
				catch (error) {
					return reply(400, { problems: [error.message] });
				}
			});
		},
	};
}
