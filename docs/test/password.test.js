import { afterEach, expect, it, vi } from 'vitest';
import password from '../../netlify/edge-functions/password.js';

const ask = (header, saved = `pâss:word`) => {
	vi.stubGlobal(`Netlify`, { env: { get: () => saved } });
	return password(new Request(`https://example.com/`, { headers: header ? { Authorization: header } : {} }));
};
const basic = (text) => `Basic ${Buffer.from(text).toString(`base64`)}`;
afterEach(() => vi.unstubAllGlobals());

it(`lets the right password through, with any username`, () => {
	expect(ask(basic(`anyone:pâss:word`))).toBeUndefined();
	expect(ask(basic(`:pâss:word`))).toBeUndefined();
});

it.each([undefined, `Basic`, `Basic !!!`, basic(`a:wrong`), basic(`a:`), `Bearer ${Buffer.from(`a:pâss:word`).toString(`base64`)}`])(`asks for it with %s`, (header) => {
	expect(ask(header).status).toBe(401);
	expect(ask(header).headers.get(`WWW-Authenticate`)).toContain(`Basic`);
});

it(`stays closed without a password set`, () => expect(ask(basic(`a:`), ``).status).toBe(503));
