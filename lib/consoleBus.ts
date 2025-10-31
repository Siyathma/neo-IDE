type Listener = (message: string) => void;

const listeners = new Set<Listener>();

export function subscribeConsole(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function consoleAppend(line: string) {
    for (const fn of listeners) fn(line);
}

export function consoleClearAll() {
    // optional: notify listeners we want a clear
}