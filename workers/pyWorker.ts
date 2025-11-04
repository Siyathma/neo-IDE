/// <reference lib="webworker" />

//messages we can post TO the worker:
//{type: "warmup"}
//{type: "run", code: string}
//{type: 'cancel'} (optional, we'll terminate from outside for now)

// simple message protocol:
//postMessage({type: 'log' | 'err'| 'done', data?: string})

let pyodide: any = null;
let running = false;

async function ensurePyodide(){
    if (pyodide) return pyodide;
    (self as any).postMessage({type: "log", data: "Loading Pyodide..."});
    // load the runtime
    importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
    //@ts-ignore
    pyodide = await (self as any).loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
});

//stream stdout/stderr back to UI
pyodide.setStdout({
    batched: (s: string) => (self as any).postMessage({type: "log", data: s}),

});
pyodide.setStderr({
    batched: (s: string) => (self as any).postMessage({type: "err", data: s})
});

(self as any).postMessage({type: "ready"});
return pyodide;
}


self.onmessage = async (e: MessageEvent) => {
    const {type, code}=(e.data || {}) as {type?: string; code?: string};

        if(type === "warmup"){
            await ensurePyodide();
            return;
        }

        if(type === "run"){
         try{
            await ensurePyodide();
            running = true;

            await pyodide.runPythonAsync(code || "");

            running = false;
            (self as any).postMessage({type: "done"});
         } catch(err: any){
            running = false;
            (self as any).postMessage({type: "err", data: String(err?.message || err)});
         }
         (self as any).postMessage({type: "done"});
        }
        return;
        if(type === "cancel"){
            // Cooperative cancel (advanced): you can set a global flag in Python and check it inside loops.
    // For now we’ll rely on main thread terminating the worker.
    return;
    }
};

   