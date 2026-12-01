import { HoverCard } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Components/HoverCard' };
export default meta;

export const Default: StoryObj = { render: () => <p style={{ padding: `6rem` }}><HoverCard card={<>Coming to dinner. <a href="/reply">See their reply</a></>}><a href="/alex">Alex Lee</a></HoverCard></p> };
