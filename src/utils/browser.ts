import puppeteer, { type Browser, type Page } from "puppeteer";
import { config } from "./config";

let browser: Browser | null = null;

export async function initializeBrowser() {
	if (browser) {
		return browser;
	}

	browser = await puppeteer.launch({
		headless: config.puppeteer.headless,
		slowMo: config.puppeteer.slowMo,
		timeout: config.puppeteer.timeout,
		// Optional: Add args for better stealth
		args: [
			"--no-sandbox",
			"--disable-setuid-sandbox",
			"--disable-dev-shm-usage",
			"--disable-accelerated-2d-canvas",
			"--no-first-run",
			"--disable-gpu",
		],
	});

	return browser;
}

export async function getNewPage() {
	const browserInstance = await initializeBrowser();
	const page = await browserInstance.newPage();

	// Set user agent rotation
	const randomUserAgent =
		config.userAgents[Math.floor(Math.random() * config.userAgents.length)];
	await page.setUserAgent({
		userAgent: randomUserAgent,
	});

	// Set viewport size (optional but recommended)
	await page.setViewport({ width: 1280, height: 720 });

	// Add request interception to avoid some tracking
	await page.setRequestInterception(true);
	page.on("request", (req) => {
		if (["image", "stylesheet", "font"].includes(req.resourceType())) {
			req.abort();
		} else {
			req.continue();
		}
	});

	return page;
}

export async function navigateToPage(url: string, page: Page) {
	try {
		console.log(`Navigating to: ${url}`);

		// Navigate to the URL
		await page.goto(url, {
			waitUntil: "networkidle2",
			timeout: config.puppeteer.timeout,
		});

		// Wait for specific content to load
		await page.waitForSelector("body", { timeout: 5000 });

		console.log(`Successfully loaded: ${url}`);
		return true;
	} catch (e) {
		console.error(`Failed to navigate to ${url}: ${e}`);
		return false;
	}
}

export async function randomDelay() {
	const delay = Math.floor(
		Math.random() * (config.requestDelay.max - config.requestDelay.min) +
			config.requestDelay.min,
	);
	await new Promise((resolve) => setTimeout(resolve, delay));
}

export async function closeBrowser() {
	if (browser) {
		await browser.close();
		console.log("Browser closed successfully");
	}
}

// At the end of your script, make sure to close the browser:
process.on("SIGINT", async () => {
	await closeBrowser();
	process.exit(0);
});
