<script lang="ts">
	import { cn } from './cn';
	import {
		dismissToast,
		holdToasts,
		releaseToasts,
		toasts,
		type ToastVariant
	} from './toast-state';

	const variantClass: Record<ToastVariant, string> = {
		success: 'border-ds-border text-ds-text',
		error: 'border-ds-error/45 text-ds-text',
		warning: 'border-ds-warning/45 text-ds-text',
		info: 'border-ds-border text-ds-text'
	};

	let region: HTMLDivElement | undefined = $state();

	$effect(() => {
		if ($toasts.length === 0) releaseToasts('hover');
	});
</script>

<!-- The region has pointer-events: none, so it gets no pointerenter; watch the document instead. -->
<svelte:document
	onvisibilitychange={() =>
		document.hidden ? holdToasts('hidden') : releaseToasts('hidden')}
	onpointerover={(e) =>
		region?.contains(e.target as Node) ? holdToasts('hover') : releaseToasts('hover')}
	onpointerout={(e) => {
		if (!e.relatedTarget) releaseToasts('hover');
	}}
/>

<div
	bind:this={region}
	class="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(100%-2rem,20rem)] flex-col gap-2"
	aria-live="polite"
	aria-relevant="additions"
>
	{#each $toasts as t (t.id)}
		<div
			class={cn(
				'pointer-events-auto relative flex items-center gap-3 rounded-ds-md border bg-ds-surface px-3 py-2.5 shadow-ds-md',
				'after:absolute after:inset-x-0 after:top-full after:h-2',
				variantClass[t.variant]
			)}
			role={t.variant === 'error' ? 'alert' : 'status'}
		>
			<p class="min-w-0 flex-1 translate-y-px text-sm leading-none">{t.message}</p>
			<button
				type="button"
				class="shrink-0 translate-y-px rounded-ds-sm px-1.5 text-sm leading-none text-ds-text-muted hover:bg-ds-surface-elevated hover:text-ds-text"
				onclick={() => dismissToast(t.id)}
			>
				Dismiss
			</button>
		</div>
	{/each}
</div>
