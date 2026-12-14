import axios from "axios";
import fs from "node:fs";
import path from "node:path";
import { config, type DataObject, imagesDir } from "./config";

export async function downloadImagesWithRateLimit(dataObjects: DataObject[]) {
	const downloadedObjects = [];

	for (const dataObject of dataObjects) {
		if (dataObject.imageUrl) {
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

export async function downloadImage(imageUrl: string, skillName: string) {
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

		// Detect image extension from URL or content
		let extension = ".png"; // default
		const urlLower = imageUrl.toLowerCase();

		if (urlLower.includes(".jpg") || urlLower.includes(".jpeg")) {
			extension = ".jpg";
		} else if (urlLower.includes(".gif")) {
			extension = ".gif";
		} else if (urlLower.includes(".webp")) {
			extension = ".webp";
		}

		// Generate filename with proper extension - handle Unicode properly
		let cleanName = skillName
			.toLowerCase()
			.replace(/[^a-z0-9а-яё_]/gi, "_") // Allow Russian characters too
			.replace(/_+/g, "_")
			.replace(/^_|_$/g, "");

		// If the name becomes empty after cleaning, use a fallback
		if (!cleanName || cleanName.length === 0) {
			cleanName = "skill_" + Math.random().toString(36).substring(2, 10);
		}

		const filename = `${cleanName}${extension}`;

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

async function randomDelay() {
	const delay = Math.floor(
		Math.random() * (config.requestDelay.max - config.requestDelay.min) +
			config.requestDelay.min,
	);
	await new Promise((resolve) => setTimeout(resolve, delay));
}

// Add a new function for parallel downloads with configurable concurrency
export async function downloadImagesParallel(
	imageUrls: string[],
	skillNames: string[],
	maxConcurrent = 5,
): Promise<string[]> {
	if (imageUrls.length !== skillNames.length) {
		throw new Error("Image URLs and skill names must have the same length");
	}

	const results: (string | null)[] = new Array(imageUrls.length).fill(null);

	// Process images in batches to avoid overwhelming the server
	for (let i = 0; i < imageUrls.length; i += maxConcurrent) {
		const batchUrls = imageUrls.slice(i, i + maxConcurrent);
		const batchNames = skillNames.slice(i, i + maxConcurrent);

		const batchPromises = batchUrls.map((url, index) =>
			downloadImage(url, batchNames[index]),
		);

		// Wait for this batch to complete before starting the next one
		const batchResults = await Promise.allSettled(batchPromises);

		// Store results in correct positions
		for (let j = 0; j < batchResults.length; j++) {
			if (batchResults[j].status === "fulfilled") {
				// @ts-ignore
				results[i + j] = batchResults[j].value;
			} else {
				console.error(`Failed to download image: ${batchUrls[j]}`);
				results[i + j] = null;
			}
		}
	}

	return results as string[];
}
