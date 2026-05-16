import fs from 'fs';
import path from 'path';
import os from 'os';

const CONFIG_FILE = path.join(os.homedir(), '.readme-generator-config.json');

interface Config {
    apiKey?: string;
}

export function saveApiKey(apiKey: string): void {
    const config: Config = { apiKey };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export function loadApiKey(): string | null {
    if (!fs.existsSync(CONFIG_FILE)) {
        return null;
    }
    try {
        const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
        const config: Config = JSON.parse(data);
        return config.apiKey || null;
    } catch (e) {
        return null;
    }
}
