<script lang="ts">
	// Shows on hover, focus and long press; Escape hides it (WCAG 1.4.13).
	// Put a focusable element inside and give it the id passed to the snippet as aria-describedby.
	import { onDestroy, type Snippet } from 'svelte';

	const { label, children }: { label: string; children: Snippet<[string]> } = $props();
	const id = $props.id();
	let open = $state(false);
	let dismissed = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const end = () => {
		clearTimeout(timer);
		open = false;
	};
	onDestroy(() => clearTimeout(timer));
</script>

<span
	class="tk-tooltip"
	role="presentation"
	data-open={open}
	data-dismissed={dismissed}
	onkeydown={(event) => event.key === 'Escape' && (dismissed = true)}
	onmouseleave={() => (dismissed = false)}
	onfocusout={() => (dismissed = false)}
	ontouchstart={() => (timer = setTimeout(() => (open = true), 500))}
	ontouchend={end}
	ontouchcancel={end}
>
	{@render children(id)}
	<span role="tooltip" {id}>{label}</span>
</span>
