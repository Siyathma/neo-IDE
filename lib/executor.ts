import { consoleAppend, consoleClearAll } from "@/lib/consoleBus";
import { ensureWorker, runPython, isReady as isWorkerReady, stopPython } from "@/lib/pyRunner";

let running = false;

export function isRunning() {
    return running;
}



export function startRun(code: string, fileName: string, onDone: ()=>void){
    if (running) return;
    running = true;

    consoleClearAll();
    consoleAppend(`▶ Running ${fileName} @ ${new Date().toLocaleTimeString()}\n`);

    //Let Monaco clear any previous error squiggles
    window.dispatchEvent(new CustomEvent ("neo:markers:clear"));

    //Boot/aattach worker and define how to handle its messages
    ensureWorker(
        (msg, kind) => {
          if (kind === "err") {
            // 1) log to console
            consoleAppend(`[error] ${msg}\n`);
      
            // 2) try to extract the line number from typical Pyodide/Python tracebacks
            // Pattern 1: File "<exec>", line 4, in <module>
            let line = 1;
            const m1 = /File\s+"<exec>",\s+line\s+(\d+)/i.exec(msg);
            if (m1 && m1[1]) {
              line = Number(m1[1]);
            } else {
              // Pattern 2: ... line 4
              const m2 = /line\s+(\d+)/i.exec(msg);
              if (m2 && m2[1]) {
                line = Number(m2[1]);
              }
            }
      
            // 3) tell Monaco to show the marker on that line
            window.dispatchEvent(
              new CustomEvent("neo:markers:error", {
                detail: {
                  message: String(msg),
                  line: Number.isFinite(line) && line > 0 ? line : 1,
                },
              })
            );
          } else {
            // normal log
            consoleAppend(`${msg}`);
            if (!/[\r\n]$/.test(msg)) consoleAppend("\n");
          }
        },
        () => {
          running = false;
          consoleAppend("✔ Done.\n");
          try { onDone(); } catch {}
        }
      );
      
    if (!isWorkerReady()){
        consoleAppend("… warming up Python runtime\n");

    }

    //Send code to the worker (stub will say "Would run N chars")
    runPython(code);
}



export function stopRun(onDone:()=>void) {
    if (!running) return;
    running = false;
    stopPython(); // kill worker (cancels instantly); next run will re-warm
    consoleAppend("■ Stopped.\n");
    try{
        onDone();
    }catch{}
}
