import { describe, expect, it } from 'vitest';
import { mountSketchFrame } from './frame_image';

describe('mountSketchFrame', () => {
	it('puts the frame under the ink canvas so the eraser cannot reach it', () => {
		const container = document.createElement('div');
		const photo = document.createElement('img');
		const canvasWrapper = document.createElement('div');
		container.append(photo, canvasWrapper);

		const frame = mountSketchFrame(canvasWrapper, '/api/sessions/s1/frame?v=1', 100, 50);

		expect(Array.from(container.children)).toEqual([photo, frame, canvasWrapper]);
		expect(frame.getAttribute('src')).toBe('/api/sessions/s1/frame?v=1');
		expect(frame.alt).toBe('');
		expect(frame.style.pointerEvents).toBe('none');
		expect(frame.style.position).toBe('absolute');
		expect(frame.style.width).toBe('100px');
		expect(frame.style.height).toBe('50px');
	});
});
