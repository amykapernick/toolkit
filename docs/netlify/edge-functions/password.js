// Asks for a password (SITE_PASSWORD in Netlify's environment variables) with any username
export default (request) => {
	const password = globalThis.Netlify.env.get(`SITE_PASSWORD`);
	if (!password) return new Response(`SITE_PASSWORD isn’t set`, { status: 503, headers: { 'Content-Type': `text/plain; charset=utf-8` } });

	const [type, encoded = ``] = (request.headers.get(`Authorization`) ?? ``).split(` `);
	let given;
	try {
		const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
		given = new TextDecoder().decode(bytes).replace(/^[^:]*:/, ``);
	}
	catch { /* Not base64 */ }

	// Nothing returned lets the request through
	if (type === `Basic` && given === password) return;
	return new Response(`Password needed`, { status: 401, headers: { 'WWW-Authenticate': `Basic realm="Toolkit", charset="UTF-8"` } });
};

export const config = { path: `/*` };
