import { getNewPage, navigateToPage } from "../utils/browser";
import { config, type DataObject } from "../utils/config";
import { downloadImagesWithRateLimit } from "../utils/imageDownloader";

export async function scrapeSkills() {
	const page = await getNewPage();

	try {
		const success = await navigateToPage(config.urls.skills, page);
		if (!success) {
			return [];
		}

		// Extract data here - you'll need to add the actual extraction logic
		// For example:
		const skillsData = await page.evaluate(() => {
			// Your HTML parsing logic here
			const skills: DataObject[] = [];

			const skillElements = document.querySelectorAll(
				"tbody tr td:nth-child(3) div",
			);

			skillElements.forEach((skillElement) => {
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
				} catch (e) {
					// Silently continue as some elements might not match our criteria
				}
			});

			return skills;
		});

		console.log(`Successfully scraped ${skillsData.length} skills`);

		return await downloadImagesWithRateLimit(skillsData);
	} finally {
		await page.close();
	}
}
