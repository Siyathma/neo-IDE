const KEY = 'neo:files'; // JSON: {[filename:string]: string}

type FileMap = Record<string, string>;

function loadMap(): FileMap{
    try{
        const raw = localStorage.getItem(KEY);
        const obj = raw ? JSON.parse(raw) as FileMap : null;
        if(obj && typeof obj === 'object') return obj;
    }catch{}
    //seed with an empty main.py
    const seed: FileMap = { 'main.py': '' };
    localStorage.setItem(KEY, JSON.stringify(seed));
    return seed;
}

function saveMap(map: FileMap){
    localStorage.setItem(KEY, JSON.stringify(map));
}

function sanitizePyName(name: string){
    let n = (name || '').trim();
    if (!n.toLowerCase().endsWith('.pY')) n+='.py';
    return n.replace(/[\\/:*?"<>|]/g, '_');;
}

//public API

// list filenames alphabetically
export function listFiles(): string[] {
    return Object.keys(loadMap()).sort();
  }

  // read a file ('' if missing)
  export function readFile(name: string): string {
    const map = loadMap();
    return map[name] ?? '';
  }
// write or create a file
export function writeFile(name: string, content: string): void {
    const map = loadMap();
    map[name] = content ?? '';
    saveMap(map);
  }
  
  // delete a file; ensures at least one file remains
export function deleteFile(name: string): void {
    const map = loadMap();
    if (!(name in map)) return;
    delete map[name];
  
    if (Object.keys(map).length === 0) {
      map['main.py'] = '';
    }
    saveMap(map);
  }

  // rename a file; returns false if source missing or target exists
export function renameFile(oldName: string, newName: string): boolean {
    const map = loadMap();
    if (!(oldName in map)) return false;
    const nn = sanitizePyName(newName);
    if (nn in map) return false;
    map[nn] = map[oldName];
    delete map[oldName];
    saveMap(map);
    return true;
  }

  // ----- Import/Export helpers -----
// import a single .py file into the workspace (makes/overwrites same name)
export async function importPyFile(file: File): Promise<{ name: string; content: string }> {
    const text = await file.text();
    const name = sanitizePyName(file.name || 'main.py');
    writeFile(name, text);
    return { name, content: text };
  }

  // export a single file as Blob
export function exportFile(name: string): { filename: string; blob: Blob } {
    const content = readFile(name);
    const filename = name.toLowerCase().endsWith('.py') ? name : `${name}.py`;
    return { filename, blob: new Blob([content], { type: 'text/x-python' }) };
  }
  
// import a JSON like { files: { "a.py": "...", "b.py": "..." } } and merge
export async function importWorkspaceJson(fileOrText: File | string): Promise<boolean> {
    try {
      const text = typeof fileOrText === 'string' ? fileOrText : await fileOrText.text();
      const data = JSON.parse(text) as { files?: Record<string, string> };
      if (!data?.files) return false;
      const map = loadMap();
      for (const [name, content] of Object.entries(data.files)) {
        map[sanitizePyName(name)] = content ?? '';
      }
      saveMap(map);
      return true;
    } catch {
      return false;
    }
  }
  
