<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { HoverCard } from '../src';

	const { Story } = defineMeta({ title: 'Components/HoverCard', component: HoverCard, argTypes: {} });
</script>

<Story name="Default">{#snippet template()}<p style="padding: 6rem"><HoverCard>{#snippet card()}Coming to dinner. <a href="#reply">See their reply</a>{/snippet}<a href="#alex">Alex Lee</a></HoverCard></p>{/snippet}</Story>
