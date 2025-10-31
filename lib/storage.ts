export const KEYS = {
    buffer: 'neo:buffer',
    fontSize: 'neo:fontSize',
};

export function loadBuffer(): string {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(KEYS.buffer) ?? '';
}

export function saveBuffer(code: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(KEYS.buffer, code);
}

export function downloadPy(filename: string, code: string) {
    const blob = new Blob([code], { type: 'text/x-python' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith('.py') ? filename : `${filename}.py`;
    a.click();
    URL.revokeObjectURL(a.href);
}