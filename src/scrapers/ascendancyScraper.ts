import { getNewPage, navigateToPage } from "../utils/browser";
import { config, type DataObject } from "../utils/config";
import { downloadImagesParallel } from "../utils/imageDownloader";

export async function scrapeAscendancies(limit: number = Infinity) {
	const page = await getNewPage();

	try {
		const success = await navigateToPage(config.urls.ascendancies, page);
		if (!success) {
			return [];
		}

		const ascendanciesData = await page.evaluate((limitParam: number) => {
			const ascendancies: DataObject[] = [];

			const ascendancyElements = document.querySelectorAll(
				"#ВосхождениеClasses>div>div .col>div>div:nth-child(2) figure",
			);

			ascendancyElements.forEach((element, index) => {
				// Respect the limit
				if (index >= limitParam) return;

				try {
					const nameElement = element.querySelector("figcaption a");
					const imageElement = element.querySelector(
						"img",
					) as HTMLImageElement | null;

					if (nameElement && imageElement) {
						const ascendancy: DataObject = {
							name: nameElement.textContent?.trim() || "",
							imageUrl: imageElement.src || "",
						};

						if (ascendancy.name) {
							ascendancies.push(ascendancy);
						}
					}
				} catch {
					// Silently continue as some elements might not match our criteria
				}
			});

			return ascendancies;
		}, limit);

		console.log(`Successfully scraped ${ascendanciesData.length} ascendancies`);

		// Download images in parallel
		if (ascendanciesData.length > 0) {
			const imageUrls = ascendanciesData.map((asc: DataObject) => asc.imageUrl);
			const ascendancyNames = ascendanciesData.map(
				(asc: DataObject) => asc.name,
			);

			try {
				const results = await downloadImagesParallel(
					imageUrls,
					ascendancyNames,
				);

				// Update the ascendancies data with image paths
				return ascendanciesData.map((asc: DataObject, index: number) => ({
					...asc,
					imageSrc: results[index] ? `./images/${results[index]}` : null,
				}));
			} catch (error) {
				console.error("Error downloading images:", error);
				return ascendanciesData; // Return data even if image download fails
			}
		}

		return ascendanciesData;
	} finally {
		await page.close();
	}
}
