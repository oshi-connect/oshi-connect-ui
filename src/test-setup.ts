import { Window } from 'happy-dom';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) {
	globalThis.crypto = webcrypto as Crypto;
}

// happy-dom has no Web Animations API, which Svelte transitions use; finish each animation at once.
if (typeof Element !== 'undefined' && !Element.prototype.animate) {
	Element.prototype.animate = function () {
		const animation = { onfinish: null as (() => void) | null, cancel() {}, currentTime: 0 };
		queueMicrotask(() => animation.onfinish?.());
		return animation as unknown as Animation;
	};
	Element.prototype.getAnimations = () => [];
}

if (typeof globalThis.localStorage === 'undefined') {
	const window = new Window();
	globalThis.window = window as unknown as Window & typeof globalThis.window;
	globalThis.document = window.document;
	globalThis.localStorage = window.localStorage;
	globalThis.navigator = window.navigator;
}
