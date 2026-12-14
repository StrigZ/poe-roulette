import fs from "node:fs";
import path from "node:path";

export type DataObject = {
	name: string;
	imageUrl: string;
	imageSrc?: string | null;
};

export const config = {
	// Rate limiting settings to avoid being blocked
	requestDelay: {
		min: 2000, // Minimum delay between requests in milliseconds
		max: 5000, // Maximum delay between requests in milliseconds
	},

	// User agent rotation to appear as different browsers
	userAgents: [
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0",
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15",
	],

	// Output directory paths
	output: {
		images: "./src/assets/images/", // Local storage for downloaded images
		json: "./src/assets/", // Location for JSON data files
	},

	// URLs for PoE data pages (you'll need to find the exact URLs)
	urls: {
		skills: "https://poe2db.tw/ru/Skill_Gems",
		ascendancies: "https://poe2db.tw/ru/Ascendancy_class",
	},

	// Puppeteer settings
	puppeteer: {
		headless: true, // Run in headless mode
		slowMo: 100, // Slow down operations for stability
		timeout: 30000, // 30 second timeout for page loads
	},
};

export const assetsDir = path.join("src", "assets");
export const imagesDir = path.join(assetsDir, "images");

// Ensure directories exist
fs.mkdirSync(assetsDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });
