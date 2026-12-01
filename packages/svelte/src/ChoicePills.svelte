<script lang="ts">
	// One choice, or several with `multiple`. `value` is always a list
	let { legend, options, value = $bindable([]), multiple = false, name, onchange }: {
		legend: string;
		options: { value: string; label: string; count?: number }[];
		value?: string[];
		multiple?: boolean;
		name?: string;
		onchange?: (value: string[]) => void;
	} = $props();

	const id = $props.id();

	function choose(option: string, checked: boolean) {
		const others = multiple ? value.filter((other) => other !== option) : [];
		value = checked ? [...others, option] : others;
		onchange?.(value);
	}
</script>

<fieldset class="tk-choices">
	<legend>{legend}</legend>
	{#each options as option (option.value)}
		<input class="sr-only" type={multiple ? 'checkbox' : 'radio'} id="{id}-{option.value}" name={name ?? id} value={option.value} checked={value.includes(option.value)} onchange={(event) => choose(option.value, event.currentTarget.checked)} />
		<label for="{id}-{option.value}">{option.label}{#if option.count !== undefined}<small>{option.count}</small>{/if}</label>
	{/each}
</fieldset>
