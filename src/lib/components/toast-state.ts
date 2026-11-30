import { writable } from 'svelte/store';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export type ToastItem = {
	id: string;
	variant: ToastVariant;
	message: string;
};

/** Why the dismiss timers wait: the tab is hidden, or the pointer is on a toast. */
export type ToastHold = 'hidden' | 'hover';

type Countdown = { left: number; since: number; timer?: ReturnType<typeof setTimeout> };

const DEFAULT_MS = 5000;

const store = writable<ToastItem[]>([]);
const countdowns = new Map<string, Countdown>();
const holds = new Set<ToastHold>();

const run = (id: string, left: number): Countdown => ({
	left,
	since: Date.now(),
	timer: setTimeout(() => dismissToast(id), left)
});

const pause = ({ left, since, timer }: Countdown): Countdown => {
	clearTimeout(timer);
	return { left: timer ? Math.max(0, left - (Date.now() - since)) : left, since: Date.now() };
};

export const toasts = {
	subscribe: store.subscribe,
	push(
		item: Omit<ToastItem, 'id'>,
		durationMs: number = DEFAULT_MS
	): string {
		const id =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `toast-${Date.now()}`;
		store.update((list) => [...list, { ...item, id }]);
		if (durationMs > 0) {
			countdowns.set(
				id,
				holds.size > 0 ? { left: durationMs, since: Date.now() } : run(id, durationMs)
			);
		}
		return id;
	}
};

export function holdToasts(reason: ToastHold): void {
	if (holds.size === 0) countdowns.forEach((c, id) => countdowns.set(id, pause(c)));
	holds.add(reason);
}

export function releaseToasts(reason: ToastHold): void {
	if (!holds.delete(reason) || holds.size > 0) return;
	countdowns.forEach((c, id) => countdowns.set(id, run(id, c.left)));
}

export function dismissToast(id: string): void {
	clearTimeout(countdowns.get(id)?.timer);
	countdowns.delete(id);
	store.update((list) => list.filter((t) => t.id !== id));
}

/** Test helper — clears all queued toasts. */
export function clearToasts(): void {
	countdowns.forEach(({ timer }) => clearTimeout(timer));
	countdowns.clear();
	holds.clear();
	store.set([]);
}
