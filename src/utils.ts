import ora from 'ora';
import fs from 'fs';
import path from 'path';

export function generateTree(dir: string, prefix = ''): string {
    let result = '';
    let files: string[];
    try {
        files = fs.readdirSync(dir).filter(f => !['node_modules', '.git', 'dist', 'build', '.vscode'].includes(f));
    } catch { return result; }
    
    files.forEach((file, index) => {
        const isLast = index === files.length - 1;
        const filePath = path.join(dir, file);
        
        result += `${prefix}${isLast ? '└── ' : '├── '}${file}\n`;
        
        try {
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                result += generateTree(filePath, prefix + (isLast ? '    ' : '│   '));
            }
        } catch (e) { }
    });
    
    return result;
}

export function showError(message: string, error?: any) {
    console.error(`\x1b[31m[Error] ${message}\x1b[0m`);
    if (error) {
        console.error(error.message || error);
    }
}

export function showInfo(message: string) {
    console.log(`\x1b[34m[Info]\x1b[0m ${message}`);
}

export function showSuccess(message: string) {
    console.log(`\x1b[32m[Success]\x1b[0m ${message}`);
}
