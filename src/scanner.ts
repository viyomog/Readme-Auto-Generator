import * as fs from 'fs';
import * as path from 'path';
import ignore, { Ignore } from 'ignore';

const MAX_LINES = 150;
const IGNORE_DIRS = ['.git', 'node_modules', 'dist', 'build', 'out', '.vscode'];

export interface FileData {
    filePath: string;
    content: string;
}

export class Scanner {
    private ig: Ignore;

    constructor(private workspaceRoot: string) {
        this.ig = (ignore as any)();
        this.ig.add(IGNORE_DIRS);
        this.loadGitignore();
    }

    private loadGitignore() {
        const gitignorePath = path.join(this.workspaceRoot, '.gitignore');
        if (fs.existsSync(gitignorePath)) {
            const content = fs.readFileSync(gitignorePath, 'utf8');
            this.ig.add(content);
        }
    }

    public scan(): FileData[] {
        return this.walk(this.workspaceRoot);
    }

    private walk(dir: string): FileData[] {
        let results: FileData[] = [];
        let list: string[];
        
        try {
            list = fs.readdirSync(dir);
        } catch (err) {
            return results;
        }

        for (const file of list) {
            const fullPath = path.join(dir, file);
            const relPath = path.relative(this.workspaceRoot, fullPath);

            if (this.ig.ignores(relPath)) {
                continue;
            }

            let stat: fs.Stats;
            try {
                stat = fs.statSync(fullPath);
            } catch (e) {
                continue;
            }

            if (stat && stat.isDirectory()) {
                results = results.concat(this.walk(fullPath));
            } else {
                if (this.isTextFile(file) && stat.size < 1000 * 1024) { // Ignore files > 1MB
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        const truncated = this.truncateLines(content, MAX_LINES);
                        results.push({ filePath: relPath, content: truncated });
                    } catch (e) {
                        // ignore unreadable files
                    }
                }
            }
        }
        return results;
    }

    private isTextFile(filename: string): boolean {
        const ext = path.extname(filename).toLowerCase();
        const textExts = ['.ts', '.js', '.jsx', '.tsx', '.json', '.html', '.css', '.scss', '.md', '.py', '.java', '.xml', '.yml', '.yaml', '.txt', '.go', '.rs'];
        return textExts.includes(ext) || filename === 'package.json';
    }

    private truncateLines(text: string, maxLines: number): string {
        const lines = text.split('\n');
        if (lines.length <= maxLines) {
            return text;
        }
        return lines.slice(0, maxLines).join('\n') + '\n\n... (file truncated)';
    }
}
