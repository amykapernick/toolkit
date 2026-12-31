import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileNames, styleSvg, toJsx, toSprite } from '../../src/lib/svg.ts';

const stroked = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none"><path stroke="#000" stroke-width="1.5" stroke-linecap="round" d="M1 1h22"/></svg>`;
const filled = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h22"/><path fill="#f00" d="M2 2h20"/></svg>`;

test(`colour replaces fills and strokes but keeps none`, () => {
	const out = styleSvg(stroked, { colour: `currentColor` });
	assert.match(out, /stroke="currentColor"/);
	assert.match(out, /fill="none"/);
});

test(`colour gives an icon with no fill one, so black shapes follow it`, () => {
	const out = styleSvg(filled, { colour: `red` });
	assert.match(out, /^<svg fill="red"/);
	assert.doesNotMatch(out, /#f00/);
});

test(`no colour keeps the icon's own colours`, () => {
	assert.match(styleSvg(filled, {}), /fill="#f00"/);
});

test(`stroke width and size`, () => {
	const out = styleSvg(stroked, { stroke: 2, size: 32 });
	assert.match(out, /stroke-width="2"/);
	assert.match(out, /width="32"/);
	assert.match(out, /height="32"/);
	assert.doesNotMatch(out, /width="24"/);
});

test(`an empty size takes width and height off`, () => {
	const out = styleSvg(stroked, { size: `` });
	assert.doesNotMatch(out, /\s(width|height)=/);
	assert.match(out, /stroke-width="1.5"/);
});

test(`empty number inputs count as unset`, () => {
	assert.match(styleSvg(stroked, { stroke: null, size: null }), /stroke-width="1.5"/);
});

test(`JSX uses camelCase attributes`, () => {
	const out = toJsx(`<svg class="a" aria-hidden="true"><path stroke-width="2" xlink:href="#x" data-x="1"/></svg>`);
	assert.equal(out, `<svg className="a" aria-hidden="true"><path strokeWidth="2" xlinkHref="#x" data-x="1"/></svg>`);
});

test(`sprite makes a symbol for each icon`, () => {
	const out = toSprite([{ name: `line`, svg: stroked }]);
	assert.match(out, /<symbol id="line" viewBox="0 0 24 24"><path/);
	assert.doesNotMatch(out, /<svg[^>]*width/);
});

test(`file names only include the set when two clash`, () => {
	assert.deepEqual(fileNames([`a/home`, `b/home`, `a/user`]), { 'a/home': `a-home`, 'b/home': `b-home`, 'a/user': `user` });
});
