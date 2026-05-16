import { ProjectData } from './parser.js';
import { FileData } from './scanner.js';

export function buildPrompt(projectData: ProjectData, files: FileData[]): string {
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
Include modern elements like generic badges (e.g., using shields.io for the tech stack or license), markdown tables if useful, and a screenshot placeholder section.
Make sure the description is compelling.

Project Context:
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
