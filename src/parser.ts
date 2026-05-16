import * as fs from 'fs';
import * as path from 'path';

export interface ProjectData {
    name: string;
    description: string;
    dependencies: string[];
    scripts: string[];
    frameworks: string[];
    repoUrl?: string;
}

export class Parser {
    constructor(private workspaceRoot: string) {}

    public parse(): ProjectData {
        const data: ProjectData = {
            name: path.basename(this.workspaceRoot),
            description: '',
            dependencies: [],
            scripts: [],
            frameworks: []
        };

        const packageJsonPath = path.join(this.workspaceRoot, 'package.json');
        
        if (fs.existsSync(packageJsonPath)) {
            try {
                const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                data.name = pkg.name || data.name;
                data.description = pkg.description || '';
                
                if (pkg.repository) {
                    data.repoUrl = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository.url;
                }
                
                if (pkg.dependencies) {
                    data.dependencies.push(...Object.keys(pkg.dependencies));
                }
                if (pkg.devDependencies) {
                    data.dependencies.push(...Object.keys(pkg.devDependencies));
                }
                
                if (pkg.scripts) {
                    data.scripts = Object.keys(pkg.scripts).map(k => `${k}: ${pkg.scripts[k]}`);
                }

                data.frameworks = this.detectFrameworks(data.dependencies);
            } catch (e) {
                // Ignore parse errors
            }
        } else {
            // Check for python/java/etc files if no package.json
            data.frameworks = this.detectFromFiles();
        }

        return data;
    }

    private detectFrameworks(deps: string[]): string[] {
        const frameworks = [];
        if (deps.includes('react')) frameworks.push('React');
        if (deps.includes('next')) frameworks.push('Next.js');
        if (deps.includes('express')) frameworks.push('Express');
        if (deps.includes('vue')) frameworks.push('Vue');
        if (deps.includes('discord.js') || deps.includes('eris')) frameworks.push('Discord Bot');
        
        if (frameworks.length === 0 && deps.length > 0) {
            frameworks.push('Generic Node.js Project');
        }
        return frameworks;
    }

    private detectFromFiles(): string[] {
        const frameworks = [];
        if (fs.existsSync(path.join(this.workspaceRoot, 'requirements.txt'))) {
            frameworks.push('Python');
        }
        if (fs.existsSync(path.join(this.workspaceRoot, 'pom.xml')) || fs.existsSync(path.join(this.workspaceRoot, 'build.gradle'))) {
            frameworks.push('Java');
        }
        if (fs.existsSync(path.join(this.workspaceRoot, 'plugin.yml'))) {
            frameworks.push('Minecraft Plugin');
        }
        return frameworks;
    }
}
