/**
 * PoE Data Scraping Script
 *
 * TODO: Implement the following steps to automate data collection from poedb.tw
 */

import { scrapeAscendancies } from "./scrapers/ascendancyScraper";
import { scrapeSkills } from "./scrapers/skillScraper";
import { closeBrowser } from "./utils/browser";
import { saveAscendanciesData, saveSkillsData } from "./utils/dataProcessor";

const PREFIX = "poe2";

async function main() {
	// Parse command line arguments
	const args = process.argv.slice(2);
	let scrapeSkillsFlag = true;
	let scrapeAscendanciesFlag = true;
	let limit = Infinity;

	// Process arguments
	for (let i = 0; i < args.length; i++) {
		switch (args[i]) {
			case "--skills":
				scrapeAscendanciesFlag = false;
				break;
			case "--ascendancies":
				scrapeSkillsFlag = false;
				break;
			case "--limit":
				if (i + 1 < args.length && !Number.isNaN(parseInt(args[i + 1]))) {
					limit = parseInt(args[i + 1]);
					i++; // Skip next argument
				}
				break;
			case "--help":
				console.log(`
Usage: pnpm scrape [options]

Options:
  --skills              Only scrape skills
  --ascendancies        Only scrape ascendancies  
  --limit <number>      Limit number of items to scrape
  --help                Show this help message

Examples:
  pnpm scrape                    # Scrape everything
  pnpm scrape --skills           # Only skills
  pnpm scrape --limit 5          # Limit to 5 items
  pnpm scrape --skills --limit 3 # Skills only, limit to 3
				`);
				return;
		}
	}

	try {
		console.log("Starting PoE data scraping...");
		console.log(
			`Scraping skills: ${scrapeSkillsFlag}, Ascendancies: ${scrapeAscendanciesFlag}, Limit: ${limit}`,
		);

		if (scrapeSkillsFlag) {
			console.log("Scraping skills...");
			const skills = await scrapeSkills(limit);
			console.log(`Scraped ${skills.length} skills`);
			await saveSkillsData(skills, PREFIX);
		}

		if (scrapeAscendanciesFlag) {
			console.log("Scraping ascendancies...");
			const ascendancies = await scrapeAscendancies(limit);
			console.log(`Scraped ${ascendancies.length} ascendancies`);
			await saveAscendanciesData(ascendancies, PREFIX);
		}

		console.log("Completed successfully!");
	} catch (e) {
		console.error(`Script failed: ${e}`);
	} finally {
		await closeBrowser();
	}
}

main();
