import { flavours, THEMES } from '@amykapernick/tokens';
import { Button, Card, Notice, Pill } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Overview' };
export default meta;

/** Every flavour in both themes, whatever the toolbar says */
export const EveryFlavour: StoryObj = {
	render: () => (
		<div style={{ display: `grid`, gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, 20rem), 1fr))`, gap: `1rem` }}>
			{Object.entries(flavours).flatMap(([name, { label }]) => THEMES.map((theme) => (
				<section key={`${name}-${theme}`} data-flavour={name} data-theme={theme} aria-label={`${label}, ${theme}`} style={{ padding: `1rem` }}>
					<h2>{label}</h2>
					<Card>
						<p><Button>Save</Button> <Button variant="secondary">Cancel</Button></p>
						<p><Pill>Primary</Pill></p>
						<Notice tone="warning"><strong>Careful</strong> This can’t be undone.</Notice>
					</Card>
				</section>
			)))}
		</div>
	),
};
