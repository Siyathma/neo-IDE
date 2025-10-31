"use client";
import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import { saveBuffer, downloadPy } from "@/lib/storage";
import { consoleAppend } from "@/lib/consoleBus";
import {
  writeFile,
  readFile,
  importPyFile,
  importWorkspaceJson,
  listFiles,
} from "@/lib/files";
import { useRouter } from "next/navigation";

const DEFAULT_CODE = 'print("Hello Neo!")\n';

export default function TopBar() {
  const {
    activeProjectId,
    projectTitle,
    fileName,
    dirty,
    isRunning,
    code,
    toggleRun,
    zoomIn,
    zoomOut,
    zoomReset,
    openProject,
    markDirty,
    setSidebarOpen,
    setSidebarTab,
    setFileName,
    setCode,
  } = useEditorState();

  // hidden input to open external files
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  //todo: wire these when storage & downloads are added
  const handleSave = () => {
    writeFile(fileName, code);
    markDirty(false);
  };

  const handleOpenExternal = () => {
    fileInputRef.current?.click();
  };

  const onFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    const lower = f.name.toLowerCase();
    if (lower.endsWith(".py")) {
      // import single file and activate it
      const { name, content } = await importPyFile(f);
      const finalContent = content || DEFAULT_CODE;
      setFileName(name);
      setCode(finalContent);
      markDirty(false);
    } else if (lower.endsWith(".json")) {
      // merge { files: { ... } } into workspace, then show a file
      const ok = await importWorkspaceJson(f);
      if (ok) {
        const names = listFiles();
        const first = names[0];
        if (first) {
          const content = readFile(first);
          const finalContent = content || DEFAULT_CODE;
          setFileName(first);
          setCode(finalContent);
          markDirty(false);
        }
      }
    } else {
      alert("Please choose a .py or a JSON with { files: { ... } }");
    }

    // allow re-selecting the same file later
    e.target.value = "";
    console.log('[open] picked:', f.name, f.size);
    const ok = await importWorkspaceJson(f);
console.log('[open] json merged:', ok, listFiles());
const { name, content } = await importPyFile(f);
console.log('[open] py imported:', name, content.slice(0, 60));
  };

  const handleDownloadPy = () => {
    //export active buffer as .py
    downloadPy(fileName, code);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
      if (mod && e.key === "Enter") {
        e.preventDefault();
        toggleRun();
      }
      if (mod && e.key === "+") {
        e.preventDefault();
        zoomIn();
      }
      if (mod && e.key === "-") {
        e.preventDefault();
        zoomOut();
      }
      if (mod && e.key === "0") {
        e.preventDefault();
        zoomReset();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [code, zoomIn, zoomOut, zoomReset, toggleRun]);

  return (
    <div className="flex items-center gap-3 border-b px-3 py-2">
      {/* project title + file name + dirty indicator */}
      <div className="flex items-center gap-2 mr-auto">
        <div className="text-sm font-medium text-gray-400">{projectTitle}</div>
        <span className="text-xs text-gray-500">•</span>
        <div className="text-xs text-gray-500">{fileName}</div>
        {dirty && (
          <div
            title="Unsaved Changes"
            className="ml-1 h-2 w-2 rounded-full bg-amber-500"
          />
        )}
      </div>

      {/* run/stop button */}
      <button
        onClick={toggleRun}
        className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
      >
        {isRunning ? "⏹ Stop" : "▶ Run"}
      </button>

      {/* save / open project buttons */}
      <button
        onClick={handleSave}
        className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
      >
        Save
      </button>
      <button
        onClick={handleOpenExternal}
        className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
      >
        Open File
      </button>

      {/* hidden picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".py,.json,application/json"
        hidden
        onChange={onFilePicked}
      />

      {/* quick export */}
      <button
        onClick={handleDownloadPy}
        className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
      >
        Export .py
      </button>

      {/* Zoom controls */}
      <div className="ml-2 flex items-center gap-1">
        <button
          onClick={zoomOut}
          title="Zoom out (Ctrl/⌘ -)"
          className="rounded border px-2 py-1 text-sm hover:bg-zinc-100"
        >
          −
        </button>
        <button
          onClick={zoomIn}
          title="Zoom in (Ctrl/⌘ +)"
          className="rounded border px-2 py-1 text-sm hover:bg-zinc-100"
        >
          +
        </button>
        <button
          onClick={zoomReset}
          title="Reset zoom (Ctrl/⌘ 0)"
          className="rounded border px-2 py-1 text-sm hover:bg-zinc-100"
        >
          100%
        </button>
        
      </div>
    </div>
  );
}
