/**
 * PoE Data Scraping Script
 *
 * TODO: Implement the following steps to automate data collection from poedb.tw
 */

import { scrapeAscendancies } from "./scrapers/ascendancyScraper";
import { scrapeSkills } from "./scrapers/skillScraper";
import { closeBrowser } from "./utils/browser";
import { processAndSaveData } from "./utils/dataProcessor";

async function main() {
	try {
		console.log("Starting PoE data scraping...");

		const skills = await scrapeSkills();
		const ascendancies = await scrapeAscendancies();

		await processAndSaveData(skills, ascendancies);

		console.log("Completed successfully!");
	} catch (e) {
		console.error(`Script failed: ${e}`);
	} finally {
		await closeBrowser();
	}
}

main();
