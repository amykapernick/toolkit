<script lang="ts">
	import { percent } from '@amykapernick/utils';

	const { label, value, max = 100, text, variant = 'bar' }: {
		label: string;
		value: number;
		max?: number;
		/** Instead of a percentage, like "3 of 5" */
		text?: string;
		variant?: 'bar' | 'circle';
	} = $props();

	const id = $props.id();
	const amount = $derived(`${percent(value, max)}%`);
</script>

<div class="tk-progress" data-variant={variant} style:--progress={amount}>
	<label for={id}>{label}</label>
	<span>{text ?? amount}</span>
	<progress class={variant === 'circle' ? 'sr-only' : undefined} {id} {value} {max}>{text ?? amount}</progress>
</div>
