import { afterEach, describe, expect, it, vi } from 'vitest';
import { fabric } from './fabric_loader';
import { applySketch, captureSketch, submitSketch } from './sketch_document';

const context = () => ({
	scale() {},
	clearRect() {},
	save() {},
	restore() {},
	transform() {},
	setTransform() {},
	beginPath() {},
	closePath() {},
	moveTo() {},
	lineTo() {},
	quadraticCurveTo() {},
	bezierCurveTo() {},
	stroke() {},
	fill() {},
	fillRect() {},
	drawImage() {},
	setLineDash() {},
	arc() {},
	translate() {},
	rotate() {}
});

describe('sketch document', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('round-trips path order, photo-pixel positions, and destination-out', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
			() => context() as unknown as CanvasRenderingContext2D
		);
		const canvas = new fabric.Canvas(document.createElement('canvas'), { width: 100, height: 50 });
		const ink = new fabric.Path('M 0 0 L 10 0', {
			fill: '',
			stroke: '#ff0000',
			strokeWidth: 4,
			originX: 'left',
			originY: 'top',
			scaleX: 1,
			scaleY: 1,
			objectCaching: false,
			globalCompositeOperation: 'source-over'
		});
		ink.set({ left: 10, top: 20 });
		const eraser = new fabric.Path('M 0 0 L 5 5', {
			fill: '',
			stroke: '#000000',
			strokeWidth: 6,
			originX: 'left',
			originY: 'top',
			scaleX: 1,
			scaleY: 1,
			objectCaching: false,
			globalCompositeOperation: 'destination-out'
		});
		eraser.set({ left: 30, top: 10 });
		canvas.add(ink);
		canvas.add(eraser);

		const doc = captureSketch(canvas, 100, 50, 200, 100);

		expect(doc.strokes.map((stroke) => (stroke.kind === 'path' ? stroke.composite : stroke.kind))).toEqual([
			'source-over',
			'destination-out'
		]);
		expect(doc.strokes[0]).toMatchObject({
			kind: 'path',
			left: 20,
			top: 40,
			strokeWidth: 8,
			stroke: '#ff0000',
			composite: 'source-over'
		});
		expect(doc.strokes[1]).toMatchObject({
			kind: 'path',
			left: 60,
			top: 20,
			composite: 'destination-out'
		});

		canvas.getObjects().slice().forEach((obj) => canvas.remove(obj));
		applySketch(canvas, doc, 100, 50);
		const restored = canvas.getObjects();
		expect(restored.map((obj) => obj.globalCompositeOperation)).toEqual(['source-over', 'destination-out']);
		expect(restored[0]?.left).toBe(10);
		expect(restored[0]?.top).toBe(20);
		expect(restored[1]?.left).toBe(30);
		expect(restored[1]?.top).toBe(10);
		expect(restored[1]?.objectCaching).toBe(false);
		canvas.dispose();
	});

	it('restores an outline group at the size and place it was drawn', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
			() => context() as unknown as CanvasRenderingContext2D
		);
		const canvas = new fabric.Canvas(document.createElement('canvas'), { width: 100, height: 50 });
		const white = new fabric.Path('M 0 0 L 40 0', { fill: '', stroke: '#ffffff', strokeWidth: 12 });
		const core = new fabric.Path('M 0 0 L 40 0', { fill: '', stroke: '#ff0000', strokeWidth: 4 });
		const outline = new fabric.Group([white, core], { objectCaching: false });
		outline.set({ left: 20, top: 15 });
		outline.setCoords();
		canvas.add(outline);
		const drawn = outline.getBoundingRect(true, true);

		const doc = captureSketch(canvas, 100, 50, 200, 100);
		canvas.getObjects().slice().forEach((obj) => canvas.remove(obj));
		applySketch(canvas, doc, 100, 50);

		const restored = canvas.getObjects()[0] as fabric.Group & { isNotVisible(): boolean };
		expect(restored.type).toBe('group');
		expect(restored.isNotVisible()).toBe(false);
		const reopened = restored.getBoundingRect(true, true);
		expect(reopened.left).toBeCloseTo(drawn.left);
		expect(reopened.top).toBeCloseTo(drawn.top);
		expect(reopened.width).toBeCloseTo(drawn.width);
		expect(reopened.height).toBeCloseTo(drawn.height);
		canvas.dispose();
	});

	it('exports the photo, then the session frame, then the ink', async () => {
		const drawImage = vi.fn();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
			() => ({ ...context(), drawImage }) as unknown as CanvasRenderingContext2D
		);
		vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (callback) {
			callback(new Blob(['jpeg']));
		});
		const canvas = new fabric.Canvas(document.createElement('canvas'), { width: 100, height: 50 });
		const image = (width: number, height: number) => {
			const img = new Image();
			Object.defineProperties(img, {
				naturalWidth: { value: width },
				naturalHeight: { value: height },
				complete: { value: true }
			});
			return img;
		};
		const photo = image(200, 100);
		const frame = image(600, 300);
		const upload = vi.fn(async () => new Response(null, { status: 200 }));

		await submitSketch({ canvas, photo, frame, canvasWidth: 100, upload });

		const drawn = drawImage.mock.calls.map((call) => call[0]);
		expect(drawn.indexOf(photo)).toBe(0);
		expect(drawImage.mock.calls[1]).toEqual([frame, 0, 0, 200, 100]);
		expect(drawn[2]).toBeInstanceOf(HTMLCanvasElement);
		expect(upload).toHaveBeenCalledOnce();
		canvas.dispose();
	});
});
