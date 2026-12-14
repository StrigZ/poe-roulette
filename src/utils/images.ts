// src/utils/images.js

// Vite resolves this at build time and gives you the emitted hashed URLs.
const modules = import.meta.glob("/src/assets/images/*.webp", {
	eager: true,
	query: "?url",
	import: "default",
});

// Build a map keyed by bare filename:
// "бесплотные_ноги.webp" -> "/poe-roulette/assets/бесплотные_ноги-abc123.webp"
const imageMap = Object.fromEntries(
	Object.entries(modules).map(([path, url]) => {
		const name = path.split("/").pop();
		return [name, url];
	}),
);

export function imageUrl(name: string) {
	// Accept either "foo.webp" or "foo"
	const file = name.endsWith(".webp") ? name : `${name}.webp`;
	return imageMap[file];
}

export function hasImage(name: string) {
	return Boolean(imageUrl(name));
}
