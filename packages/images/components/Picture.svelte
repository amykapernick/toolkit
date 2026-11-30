<script>
	import { pictureAttributes } from '../src/picture.js';

	let { image, alt, sizes, priority, sources, fit, position, style, ...rest } = $props();
	const picture = $derived(pictureAttributes(image, { alt, sizes, priority, sources, fit, position }));
</script>

<picture>
	{#each picture.sources as source (source)}<source {...source}>{/each}
	<img {...picture.img} {alt} {...rest} style={[picture.img.style, style].filter(Boolean).join(`;`) || null}>
</picture>
