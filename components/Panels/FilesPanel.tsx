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
import { downloadAll } from "@/lib/zipAll";
import { constants } from "buffer";

const DEFAULT_CODE = 'print("Hello Neo!")\n';

export default function FilesPanel() {
  const { fileName, dirty, setFileName, setCode, markDirty, setSidebarOpen } =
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
    let base = (newName || "new_file").trim();
    // Add .py extension if not present (sanitizePyName will handle it, but we check here too)
    if (!base.toLowerCase().endsWith(".py")) {
      base += ".py";
    }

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

    if (name === fileName && dirty) {
      const ok = confirm("Unsaved changes will be lost. Delete anyway?");
      if (!ok) return;
    }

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
          className="w-full border border-gray-300 bg-white px-2 py-1 rounded text-gray-700 placeholder-gray-400"
          placeholder="New file name (e.g., utils.py)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button
          className="border border-gray-300 px-3 py-1 hover:bg-gray-50 text-gray-700 rounded"
          onClick={() => createFile(newName)}
        >
          New
        </button>
        <label className="cursor-pointer border border-gray-300 px-3 py-1 hover:bg-gray-50 text-gray-700 rounded">
          Import
          <input
            type="file"
            accept=".py,.json,application/json"
            hidden
            onChange={(e) => e.target.files && onImportPick(e.target.files[0])}
          />
        </label>
      </div>

      <div className="text-xs uppercase text-gray-500 font-semibold">Files</div>

      <div className="space-y-2">
        {files.map((name) => (
          <div
            key={name}
            className="flex items-center justify-between rounded border border-gray-200 px-3 py-2 bg-white hover:bg-gray-50"
          >
            <div>
              <div
                className={`font-mono text-gray-700 ${
                  name === fileName ? "font-semibold" : ""
                }`}
              >
                {name}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="border border-gray-300 px-2 py-1 text-sm hover:bg-gray-100 text-gray-700 rounded"
                onClick={() => openFile(name)}
              >
                Open
              </button>
              <button
                className="border border-gray-300 px-2 py-1 text-sm hover:bg-gray-100 text-gray-700 rounded"
                onClick={() => doRename(name)}
              >
                Rename
              </button>
              <button
                className="border border-gray-300 px-2 py-1 text-sm hover:bg-gray-100 text-gray-700 rounded"
                onClick={() => doExport(name)}
              >
                Export
              </button>
              <button
                className="border border-gray-300 px-2 py-1 text-sm hover:bg-gray-100 text-gray-700 rounded"
                onClick={() => doDelete(name)}
              >
                Delete
              </button>
              <button
                className="border border-gray-300 px-3 py-1 hover:bg-gray-100 text-gray-700 rounded"
                onClick={downloadAll}
                title="Download all files as neo-workspace.zip"
              >
                Download All
              </button>
            </div>
          </div>
        ))}
        {files.length === 0 && (
          <div className="text-gray-400 text-sm">No files yet.</div>
        )}
      </div>
    </div>
  );
}
