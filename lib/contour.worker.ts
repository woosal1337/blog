import { createChromeRenderer } from "./contour-surface";

self.onmessage = async ({
	data,
}: MessageEvent<{ seed: string; light: ImageData }>) => {
	try {
		const render = await createChromeRenderer(data.seed, data.light);
		for (const size of [320, 1024]) {
			const pixels = render(size);
			const image = new ImageData(pixels, size, size);
			self.postMessage(
				{ image, complete: size === 1024 },
				{ transfer: [pixels.buffer] },
			);
		}
	} catch {
		self.postMessage(null);
	}
};
