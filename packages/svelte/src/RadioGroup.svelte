<script lang="ts" generics="Value extends string">
	let { legend, help, error, options, value = $bindable(), name, required = false, onchange }: {
		legend: string;
		help?: string;
		error?: string | null;
		options: { value: Value; label: string; help?: string }[];
		value?: Value;
		name?: string;
		required?: boolean;
		onchange?: (value: Value) => void;
	} = $props();

	const id = $props.id();
	const describedBy = $derived([help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined);
</script>

<fieldset class="tk-radios" aria-describedby={describedBy}>
	<legend>{legend}</legend>
	{#if help}<span class="tk-field_help" id="{id}-help">{help}</span>{/if}
	{#if error}<span class="tk-field_error" id="{id}-error">{error}</span>{/if}
	{#each options as option (option.value)}
		<div class="tk-check">
			<input type="radio" id="{id}-{option.value}" name={name ?? id} value={option.value} {required} bind:group={value} onchange={() => onchange?.(option.value)} aria-describedby={option.help ? `${id}-${option.value}-help` : undefined} />
			<label for="{id}-{option.value}">{option.label}</label>
			{#if option.help}<span class="tk-field_help" id="{id}-{option.value}-help">{option.help}</span>{/if}
		</div>
	{/each}
</fieldset>
