#!/usr/bin/env node
import { Command } from 'commander';
import { loadApiKey, saveApiKey } from './config.js';
import { Scanner } from './scanner.js';
import { Parser } from './parser.js';
import { buildPrompt } from './promptBuilder.js';
import inquirer from 'inquirer';
import { generateTree, showError, showInfo, showSuccess } from './utils.js';
import { generateReadme } from './gemini.js';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import updateNotifier from 'update-notifier';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgPath = path.join(__dirname, '../package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

updateNotifier({ pkg }).notify();

const program = new Command();

program
    .name('readme-gen')
    .description('Automatically generates a professional README.md using Google Gemini AI.')
    .version(pkg.version, '-v, --version', 'Output the current version');

program
    .option('-k, --set-key <key>', 'Set your Gemini API key')
    .option('-t, --theme <theme>', 'Theme/style of the README (e.g. minimal, detailed)')
    .option('--tone <tone>', 'Tone of the README (e.g. professional, playful)')
    .option('-p, --prompt <prompt>', 'Custom instructions for the AI')
    .option('-l, --lang <lang>', 'Target language (e.g. es, fr, zh)')
    .option('-y, --skip-questions', 'Skip interactive questions')
    .action(async (options) => {
        if (options.setKey) {
            saveApiKey(options.setKey);
            showSuccess('API Key saved successfully!');
            return;
        }

        const apiKey = loadApiKey();
        if (!apiKey) {
            showError('API Key is not set.');
            showInfo('Please run: readme-gen --set-key <YOUR_GEMINI_API_KEY>');
            return;
        }

        let answers: any = { githubUser: '', sponsor: '', license: 'None' };
        if (!options.skipQuestions) {
            answers = await inquirer.prompt([
                { type: 'input', name: 'githubUser', message: 'What is your GitHub username? (Leave blank to skip)' },
                { type: 'input', name: 'sponsor', message: 'Do you want to add a Sponsor link? (e.g. patreon or buymeacoffee)' },
                { type: 'list', name: 'license', message: 'Which License are you using?', choices: ['MIT', 'Apache 2.0', 'GPLv3', 'None'] }
            ]);
        }

        const workspaceRoot = process.cwd();
        console.log(`Analyzing project at: ${workspaceRoot}`);

        const tree = generateTree(workspaceRoot);

        const spinner = ora('Parsing project structure...').start();
        
        try {
            const parser = new Parser(workspaceRoot);
            const projectData = parser.parse();

            spinner.text = 'Scanning files...';
            const scanner = new Scanner(workspaceRoot);
            const files = scanner.scan();

            spinner.text = 'Building prompt...';
            const prompt = buildPrompt(projectData, files, tree, options, answers);

            spinner.text = 'Waiting for Gemini AI response...';
            const readmeContent = await generateReadme(prompt, apiKey);

            spinner.succeed('README generated successfully!');
            
            const outPath = path.join(workspaceRoot, 'README-draft.md');
            fs.writeFileSync(outPath, readmeContent, 'utf-8');
            
            showSuccess(`Draft saved to: ${outPath}`);
            showInfo('Please review README-draft.md and rename it to README.md if you are satisfied.');

        } catch (error: any) {
            spinner.fail('Failed to generate README');
            showError('Generation Error', error);
        }
    });

program.parse();
