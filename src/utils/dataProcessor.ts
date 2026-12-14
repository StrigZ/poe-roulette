import fs from "node:fs";
import path from "node:path";
import { config, type DataObject } from "./config";
import { downloadImagesParallel } from "./imageDownloader";

export async function processAndSaveData(
	skills: DataObject[],
	ascendancies: DataObject[],
	prefix: string,
) {
	// Save both types together (for backward compatibility)
	await saveSkillsData(skills, prefix);
	await saveAscendanciesData(ascendancies, prefix);
}

export async function saveSkillsData(skills: DataObject[], prefix: string) {
	try {
		const skillsPath = path.join(config.output.json, `${prefix}_skills.json`);
		fs.writeFileSync(skillsPath, JSON.stringify(skills, null, 2));
		console.log(`Saved ${skills.length} skills to ${skillsPath}`);

		// Download images in parallel for skills
		if (skills.length > 0) {
			const imageUrls = skills.map((skill) => skill.imageUrl);
			const skillNames = skills.map((skill) => skill.name);

			try {
				const results = await downloadImagesParallel(imageUrls, skillNames, 10);

				// Update the skills data with image paths
				const updatedSkills = skills.map((skill, index) => ({
					...skill,
					imageSrc: results[index] ? `./images/${results[index]}` : null,
				}));

				// Save updated skills with image paths
				fs.writeFileSync(skillsPath, JSON.stringify(updatedSkills, null, 2));
			} catch (error) {
				console.error("Error downloading images for skills:", error);
			}
		}
	} catch (e) {
		console.error(`Failed to save skills: ${e}`);
	}
}

export async function saveAscendanciesData(
	ascendancies: DataObject[],
	prefix: string,
) {
	try {
		const ascendanciesPath = path.join(
			config.output.json,
			`${prefix}_ascendancies.json`,
		);
		fs.writeFileSync(ascendanciesPath, JSON.stringify(ascendancies, null, 2));
		console.log(
			`Saved ${ascendancies.length} ascendancies to ${ascendanciesPath}`,
		);

		// Download images in parallel for ascendancies
		if (ascendancies.length > 0) {
			const imageUrls = ascendancies.map((asc) => asc.imageUrl);
			const ascendancyNames = ascendancies.map((asc) => asc.name);

			try {
				const results = await downloadImagesParallel(
					imageUrls,
					ascendancyNames,
					10,
				);

				// Update the ascendancies data with image paths
				const updatedAscendancies = ascendancies.map((asc, index) => ({
					...asc,
					imageSrc: results[index] ? `./images/${results[index]}` : null,
				}));

				// Save updated ascendancies with image paths
				fs.writeFileSync(
					ascendanciesPath,
					JSON.stringify(updatedAscendancies, null, 2),
				);
			} catch (error) {
				console.error("Error downloading images for ascendancies:", error);
			}
		}
	} catch (e) {
		console.error(`Failed to save ascendancies: ${e}`);
	}
}
