import fs from "node:fs";
import path from "node:path";
import type { DataObject } from "./config";

export async function saveDataToFile(data: DataObject[], filename: string) {
	try {
		const filePath = path.join("./src/assets/", filename);
		const jsonData = JSON.stringify(data, null, 2);
		fs.writeFileSync(filePath, jsonData);
		console.log(`Saved data to ${filename}`);
	} catch (e) {
		console.error(`Failed to save ${filename}: ${e}`);
	}
}

export async function processAndSaveData(
	skills: DataObject[],
	ascendancies: DataObject[],
) {
	// Validate data
	const validatedSkills = skills.filter(
		(skill) => skill.name.trim().length > 0,
	);
	const validatedAscendancies = ascendancies.filter(
		(asc) => asc.name.trim().length > 0,
	);

	// Save to JSON files
	await saveDataToFile(validatedSkills, "poe2_skills.json");
	await saveDataToFile(validatedAscendancies, "poe2_ascendancies.json");

	console.log(
		`Successfully saved ${validatedSkills.length} skills and ${validatedAscendancies.length} ascendancies`,
	);
}
