import { ProjectData } from './parser.js';
import { FileData } from './scanner.js';

export function buildPrompt(projectData: ProjectData, files: FileData[], tree: string, options: any, answers: any): string {
    let prompt = `Analyze the following project data and generate a professional GitHub README with:

# Title
# Description
# Features
# Installation
# Usage
# Tech Stack
# Project Structure
# API section if applicable
# Contributing
# License

Generate the README.md content only, do not wrap in markdown code blocks.
`;

    if (answers.githubUser || projectData.repoUrl) {
        prompt += `\nInclude dynamic shields.io badges at the top for NPM Version, License, and Downloads using the package name or repo URL.`;
    }

    if (answers.sponsor) {
        prompt += `\nInclude a "Sponsor" section linking to: ${answers.sponsor}`;
    }

    if (answers.license && answers.license !== 'None') {
        prompt += `\nEnsure the License section states the project is under the ${answers.license} license.`;
    }

    if (options.theme) {
        prompt += `\nThe theme/style of the README should be: ${options.theme}`;
    }
    if (options.tone) {
        prompt += `\nThe tone of the writing should be: ${options.tone}`;
    }
    if (options.prompt) {
        prompt += `\nAdditional custom instructions: ${options.prompt}`;
    }
    if (options.lang) {
        prompt += `\nIMPORTANT: TRANSLATE THE ENTIRE README INTO THIS LANGUAGE: ${options.lang}`;
    }

    prompt += `\n\nIdentify the most critical or interesting code snippet from the provided files and feature it prominently in a syntax-highlighted block under the "Usage" section.`;

    prompt += `\n\nInclude the following ASCII directory tree under the "Project Structure" section:\n\`\`\`\n${tree}\n\`\`\`\n`;

    prompt += `\nProject Context:
Name: ${projectData.name}
Description: ${projectData.description || 'Not provided'}
Detected Frameworks: ${projectData.frameworks.join(', ') || 'None specifically detected'}
Dependencies: ${projectData.dependencies.join(', ')}
Scripts: ${projectData.scripts.join(', ')}

Here are some important files from the project to understand the logic and features:

`;

    for (const file of files) {
        prompt += `\n--- FILE: ${file.filePath} ---\n${file.content}\n------------------------\n`;
    }

    return prompt;
}
