import assert from 'node:assert/strict';
import { test } from 'node:test';
import { iconStyle } from '../../src/lib/iconStyle.ts';

const svg = (inner: string, attrs = ``) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${attrs}>${inner}</svg>`;

test(`folder names decide first`, () => {
	assert.equal(iconStyle(`nucleo/ui/outline-24/home`, svg(`<path d="M1 1"/>`)), `outline`);
	assert.equal(iconStyle(`font-awesome-pro/solid/home`, svg(`<path stroke="#000" d="M1 1"/>`)), `filled`);
	assert.equal(iconStyle(`shopping-duotone-glyph-vectors/cart`, svg(`<path d="M1 1"/>`)), `duotone`);
	assert.equal(iconStyle(`twemoji-emojis/smile`, svg(`<path d="M1 1"/>`)), `emoji`);
	assert.equal(iconStyle(`lineicons/emoji/rounded/bulk/grin`, svg(`<path d="M1 1"/>`)), `duotone`);
	// The icon's own name doesn't count
	assert.equal(iconStyle(`my-set/color-picker`, svg(`<path d="M1 1"/>`)), `filled`);
});

test(`otherwise the SVG decides`, () => {
	assert.equal(iconStyle(`set/a`, svg(`<path stroke="currentColor" d="M1 1"/>`, ` fill="none"`)), `outline`);
	assert.equal(iconStyle(`set/a2`, svg(`<path fill="none" stroke="#111" d="M1 1"/>`)), `outline`);
	assert.equal(iconStyle(`set/a3`, svg(`<g fill="none" stroke="#111"><circle r="1"/><path d="M1 1"/></g>`)), `outline`);
	assert.equal(iconStyle(`set/b`, svg(`<path d="M1 1"/>`)), `filled`);
	assert.equal(iconStyle(`set/c`, svg(`<path d="M1 1"/><path opacity=".4" d="M2 2"/>`)), `duotone`);
	assert.equal(iconStyle(`set/d`, svg(`<path fill="#f00" d="M1 1"/><path fill="#0f0" d="M2 2"/>`)), `colour`);
	assert.equal(iconStyle(`set/e`, svg(`<path stroke="currentColor" d="M1 1"/><circle fill="currentColor" r="2"/>`)), `monochrome`);
});
