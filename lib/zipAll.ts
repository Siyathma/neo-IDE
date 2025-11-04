import JSZip from "jszip";
import{listFiles, readFile} from "./files";

export async function downloadAll() {
    const zip = new JSZip();
    for (const name of listFiles()) {
      zip.file(name.endsWith(".py") ? name : `${name}.py`, readFile(name));
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "neo-workspace.zip";
    a.click();
    URL.revokeObjectURL(a.href);
  }
