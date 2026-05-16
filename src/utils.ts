import ora from 'ora';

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
