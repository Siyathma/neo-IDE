"use client";

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import {
  readFile,
  writeFile,
  importPyFile,
  exportFile,
  importWorkspaceJson,
  listFiles,
  deleteFile as fsDelete,
  renameFile as fsRename,
} from "@/lib/files";
import { constants } from "buffer";

const DEFAULT_CODE = 'print("Hello Neo!")\n';

export default function FilesPanel() {
  const { fileName, setFileName, setCode, markDirty, setSidebarOpen } =
    useEditorState();

  const [files, setFiles] = React.useState<string[]>(() => listFiles());
  const [newName, setNewName] = React.useState<string>("");

  const refresh = () => setFiles(listFiles());

  //actions
  const openFile = (name: string) => {
    const content = readFile(name);
    const finalContent = content || DEFAULT_CODE;
    setFileName(name);
    setCode(finalContent);
    markDirty(false);
    setSidebarOpen(false);
  };

  const createFile = (name: string) => {
    let base = (newName || "new_file.py").trim();
    if (!base.toLowerCase().endsWith(".py")) base += ".py";

    //ensure unique
    let candidate = base;
    let i = 1;
    const current = new Set(listFiles());
    while (current.has(candidate)) {
      const dot = base.lastIndexOf(".");
      const stem = dot >= 0 ? base.slice(0, dot) : base;
      const ext = dot >= 0 ? base.slice(dot) : "";
      candidate = `${stem}_${i}${ext}`;
      i++;
    }

    writeFile(candidate, "");
    setNewName("");
    refresh();
    openFile(candidate);
  };

  const doDelete = (name: string) => {
    const deletingActive = name === fileName;
    fsDelete(name);
    const next = listFiles();
    setFiles(next);

    if (deletingActive) {
      // open first available file after deletion
      const fallback = next[0] || "main.py";
      const content = readFile(fallback);
      const finalContent = content || DEFAULT_CODE;
      setFileName(fallback);
      setCode(finalContent);
      markDirty(false);
    }
  };

  const doRename = (name: string) => {
    const to = prompt("Rename file to:", name);
    if (!to || to === name) return;
    const ok = fsRename(name, to);
    if (!ok) {
      alert("Rename failed (target may already exist).");
      return;
    }
    refresh();
    if (fileName === name) {
      setFileName(to);
      // content is same file, name changed only
    }
  };

  const doExport = (name: string) => {
    const { filename, blob } = exportFile(name);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onImportPick = async (file: File) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".py")) {
      const { name, content } = await importPyFile(file);
      refresh();
      openFile(name);
      return;
    }

    if (lower.endsWith(".json")) {
      const ok = await importWorkspaceJson(file);
      refresh();
      if (ok) {
        // keep current active file if it still exists; otherwise open first
        const exists = listFiles().includes(fileName);
        const toOpen = exists ? fileName : listFiles()[0];
        if (toOpen) openFile(toOpen);
      }
      return;
    }
    alert(
      "Unsupported file type. Please import a .py or a JSON with { files: { ... } }."
    );
  };

  return (
    <div className="space-y-3">
      {/* Create / Import */}
      <div className="flex gap-2">
        <input
          className="w-full border bg-transparent px-2 py-1"
          placeholder="New file name (e.g., utils.py)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button
          className="border px-3 py-1 hover:bg-white/10"
          onClick={() => createFile(newName)}
        >
          New
        </button>
        <label className="cursor-pointer border px-3 py-1 hover:bg-white/10">
          Import
          <input
            type="file"
            accept=".py,.json,application/json"
            hidden
            onChange={(e) => e.target.files && onImportPick(e.target.files[0])}
          />
        </label>
      </div>

      <div className="text-xs uppercase text-zinc-400">Files</div>

      <div className="space-y-2">
        {files.map((name) => (
          <div
            key={name}
            className="flex items-center justify-between rounded border px-3 py-2"
          >
            <div>
              <div
                className={`font-mono ${
                  name === fileName ? "font-semibold" : ""
                }`}
              >
                {name}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="border px-2 py-1 text-sm hover:bg-white/10"
                onClick={() => openFile(name)}
              >
                Open
              </button>
              <button
                className="border px-2 py-1 text-sm hover:bg-white/10"
                onClick={() => doRename(name)}
              >
                Rename
              </button>
              <button
                className="border px-2 py-1 text-sm hover:bg-white/10"
                onClick={() => doExport(name)}
              >
                Export
              </button>
              <button
                className="border px-2 py-1 text-sm hover:bg-white/10"
                onClick={() => doDelete(name)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {files.length === 0 && (
          <div className="text-zinc-400 text-sm">No files yet.</div>
        )}
      </div>
    </div>
  );
}
