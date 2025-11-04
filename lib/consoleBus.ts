type Listener = (message: string | { __clear__: boolean }) => void;

const listeners = new Set<Listener>();

export function subscribeConsole(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function consoleAppend(line: string) {
    for (const fn of listeners) fn(line);
}

export function consoleClearAll() {
    for (const fn of listeners) fn({ __clear__: true });
}