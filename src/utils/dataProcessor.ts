import fs from "node:fs";
import path from "node:path";
import { config, type DataObject } from "./config";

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
	} catch (e) {
		console.error(`Failed to save ascendancies: ${e}`);
	}
}
