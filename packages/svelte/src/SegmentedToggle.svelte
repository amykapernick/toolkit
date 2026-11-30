<script lang="ts" generics="Value extends string">
	let { legend, options, value = $bindable(), onchange }: {
		legend: string;
		options: { value: Value; label: string }[];
		value: Value;
		onchange?: (value: Value) => void;
	} = $props();

	const id = $props.id();
</script>

<fieldset class="tk-segmented">
	<legend class="sr-only">{legend}</legend>
	<div class="tk-segmented_options">
		{#each options as option (option.value)}
			<input class="sr-only" type="radio" id="{id}-{option.value}" name={id} value={option.value} bind:group={value} onchange={() => onchange?.(option.value)} />
			<label for="{id}-{option.value}">{option.label}</label>
		{/each}
	</div>
</fieldset>
