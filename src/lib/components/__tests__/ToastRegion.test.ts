// @vitest-environment happy-dom
import { render, screen, cleanup, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { get } from 'svelte/store';
import { tick } from 'svelte';
import ToastRegion from '../ToastRegion.svelte';
import { clearToasts, holdToasts, releaseToasts, toasts } from '../toast-state';

describe('ToastRegion', () => {
	afterEach(() => {
		cleanup();
		clearToasts();
		vi.useRealTimers();
	});

	it('renders pushed toasts', async () => {
		render(ToastRegion);
		toasts.push({ variant: 'info', message: 'Saved' });
		await tick();
		expect(screen.getByText('Saved')).toBeTruthy();
	});

	it('keeps the time left while held, for each reason until all are released', () => {
		vi.useFakeTimers();
		toasts.push({ variant: 'info', message: 'Saved' }, 1000);
		vi.advanceTimersByTime(600);
		holdToasts('hidden');
		holdToasts('hover');
		vi.advanceTimersByTime(5000);
		releaseToasts('hover');
		vi.advanceTimersByTime(5000);
		expect(get(toasts)).toHaveLength(1);
		releaseToasts('hidden');
		vi.advanceTimersByTime(399);
		expect(get(toasts)).toHaveLength(1);
		vi.advanceTimersByTime(1);
		expect(get(toasts)).toHaveLength(0);
	});

	it('waits while the pointer is on a toast', async () => {
		vi.useFakeTimers();
		render(ToastRegion);
		toasts.push({ variant: 'info', message: 'Saved' }, 1000);
		await tick();
		await fireEvent.pointerOver(screen.getByText('Saved'));
		vi.advanceTimersByTime(5000);
		expect(get(toasts)).toHaveLength(1);
		await fireEvent.pointerOver(document.body);
		vi.advanceTimersByTime(1000);
		expect(get(toasts)).toHaveLength(0);
	});

	it('starts a toast pushed during a hold only after the release', () => {
		vi.useFakeTimers();
		holdToasts('hidden');
		toasts.push({ variant: 'info', message: 'Saved' }, 1000);
		vi.advanceTimersByTime(5000);
		releaseToasts('hidden');
		vi.advanceTimersByTime(1000);
		expect(get(toasts)).toHaveLength(0);
	});
});
