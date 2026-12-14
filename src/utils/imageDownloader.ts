import axios from "axios";
import fs from "node:fs";
import path from "node:path";
import { config, type DataObject, imagesDir } from "./config";

export async function downloadImagesWithRateLimit(dataObjects: DataObject[]) {
	const downloadedObjects = [];

	for (const dataObject of dataObjects) {
		if (dataObject.imageUrl) {
			const filename = generateImageName(dataObject.name);
			const result = await downloadImage(dataObject.imageUrl, dataObject.name);

			if (result) {
				downloadedObjects.push({
					...dataObject,
					imageSrc: `./images/${result}`,
				});
			} else {
				downloadedObjects.push({
					...dataObject,
					imageSrc: null,
				});
			}
		} else {
			downloadedObjects.push({
				...dataObject,
				imageSrc: null,
			});
		}

		await randomDelay();
	}

	return downloadedObjects;
}

export async function downloadImage(imageUrl: string, filename: string) {
	try {
		// Add user agent to avoid blocking
		const response = await axios.get(imageUrl, {
			responseType: "arraybuffer",
			headers: {
				"User-Agent":
					config.userAgents[
						Math.floor(Math.random() * config.userAgents.length)
					],
				Accept: "image/webp,image/apng,image/*,*/*;q=0.8",
			},
			timeout: 10000, // 10 second timeout
		});

		// Save image to local directory
		const imagePath = path.join(imagesDir, filename);
		fs.writeFileSync(imagePath, response.data);

		console.log(`Downloaded image: ${filename}`);
		return filename;
	} catch (e) {
		console.error(`Failed to download image ${imageUrl}: ${e}`);
		return null;
	}
}

export function generateImageName(
	skillName: string,
	extension: string = ".png",
): string {
	// Clean the name to make it filesystem-safe
	const cleanName = skillName
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "_") // Replace non-alphanumeric with underscores
		.replace(/_+/g, "_") // Remove multiple consecutive underscores
		.replace(/^_|_$/g, ""); // Remove leading/trailing underscores

	return `${cleanName}${extension}`;
}

async function randomDelay() {
	const delay = Math.floor(
		Math.random() * (config.requestDelay.max - config.requestDelay.min) +
			config.requestDelay.min,
	);
	await new Promise((resolve) => setTimeout(resolve, delay));
}
