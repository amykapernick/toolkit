// A deployed site can ask for a password (HTTP Basic, with any username): SITE_PASSWORD, only ever sent to BASE_URL
const origin = () => new URL(process.env.BASE_URL).origin;

/** Playwright's httpCredentials, if there's a password */
export const credentials = () => process.env.BASE_URL && process.env.SITE_PASSWORD
	? { username: `tests`, password: process.env.SITE_PASSWORD, origin: origin() }
	: undefined;

/** fetch, with the password if it's for the site */
export const siteFetch = (url, options = {}) => {
	const login = credentials();
	if (!login || new URL(url).origin !== login.origin) return fetch(url, options);
	const encoded = Buffer.from(`${login.username}:${login.password}`).toString(`base64`);
	return fetch(url, { ...options, headers: { ...options.headers, Authorization: `Basic ${encoded}` } });
};

/** A Puppeteer page that answers with the password, instead of having it in pa11y's options or a URL, which get saved */
export const newPage = async (browser) => {
	const page = await browser.newPage();
	const login = credentials();
	if (login) await page.authenticate({ username: login.username, password: login.password });
	return page;
};
