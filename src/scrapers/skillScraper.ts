import { getNewPage, navigateToPage } from "../utils/browser";
import { config, type DataObject } from "../utils/config";
import { downloadImagesWithRateLimit } from "../utils/imageDownloader";

export async function scrapeSkills(limit: number = Infinity) {
	const page = await getNewPage();

	try {
		const success = await navigateToPage(config.urls.skills, page);
		if (!success) {
			return [];
		}

		// Extract data here - you'll need to add the actual extraction logic
		// For example:
		const skillsData = await page.evaluate((limitParam: number) => {
			// Your HTML parsing logic here
			const skills: DataObject[] = [];

			// Let's first try a more general approach to find skill elements
			const skillElements = document.querySelectorAll(
				"tbody tr td:nth-child(3) div",
			);

			skillElements.forEach((skillElement, index) => {
				// Respect the limit
				if (index >= limitParam) return;

				try {
					const nameElement = skillElement.querySelector("figcaption a");
					const imageElement = skillElement.querySelector(
						"img",
					) as HTMLImageElement | null;

					if (nameElement && imageElement) {
						const skill: DataObject = {
							name: nameElement.textContent?.trim() || "",
							imageUrl: imageElement.src || "",
						};

						if (skill.name) {
							skills.push(skill);
						}
					}
				} catch {
					// Silently continue as some elements might not match our criteria
				}
			});

			return skills;
		}, limit);

		console.log(`Successfully scraped ${skillsData.length} skills`);

		return await downloadImagesWithRateLimit(skillsData);
	} finally {
		await page.close();
	}
}
