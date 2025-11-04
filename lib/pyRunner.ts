let worker: Worker | null = null;
let ready = false;

//Handlers provided by the caller(executor)
let onLogHandler: (s: string, kind?: "err")=>void = ()=>{};
let onDoneHandler: ()=>void = ()=>{};

function attachHandlers(w: Worker){
    w.onmessage = (e: MessageEvent) => {
        const { type, data} = (e.data || {}) as {type?: string; data?: string};
        if (type === "log") onLogHandler(String(data ?? ""));
    if (type === "err") onLogHandler(String(data ?? ""), "err");
    if (type === "ready") ready = true;
    if (type === "done") onDoneHandler();
    }
}

export function ensureWorker(
    onLog: (s: string, kind?: "err")=>void,
    onDone: ()=>void,
){
    onLogHandler = onLog;
    onDoneHandler = onDone;

    if (!worker){
        ready = false;
        worker = new Worker(new URL("../workers/pyWorker.ts", import.meta.url),{
            type: "module",    });

            attachHandlers(worker);
            worker.postMessage({ type: "warmup" });
    }
    return worker;
};

export function stopPython() {
    if (worker) {
      try {
        worker.terminate();
      } catch {}
      worker = null;
      ready = false;
    }
  }

export function runPython(code: string){
    if (!worker) return;
    worker.postMessage({ type: "run", code });
}

export function isReady(){
    return ready;
}