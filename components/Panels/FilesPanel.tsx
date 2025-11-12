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
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);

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
    <div className="flex flex-col flex-1 min-h-0">
      <div className="space-y-3 shrink-0">
        {/* Create / Import */}
        <div className="flex gap-2">
          <input
            className="w-full border border-gray-200 bg-white px-3 py-1.5 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-purple-300 shadow-sm transition-all"
            placeholder="New file name (e.g., utils.py)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button
            className="border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-all shadow-sm hover:shadow"
            onClick={() => createFile(newName)}
          >
            New
          </button>
          <label className="cursor-pointer border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-all shadow-sm hover:shadow">
            Import
            <input
              type="file"
              accept=".py,.json,application/json"
              hidden
              onChange={(e) =>
                e.target.files && onImportPick(e.target.files[0])
              }
            />
          </label>
        </div>

        <div className="text-xs uppercase text-gray-500 font-semibold">
          Files
        </div>
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto min-h-0">
        {files.map((name) => (
          <div
            key={name}
            className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2.5 bg-white hover:bg-gray-50 relative shadow-sm transition-all"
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
            <div className="flex gap-2 items-center">
              <button
                className="border border-gray-200 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-all shadow-sm hover:shadow"
                onClick={() => openFile(name)}
              >
                Open
              </button>
              <div className="relative">
                <button
                  className="border border-gray-200 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-center transition-all shadow-sm hover:shadow"
                  onClick={() => setOpenMenu(openMenu === name ? null : name)}
                  title="More options"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                  </svg>
                </button>
                {openMenu === name && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setOpenMenu(null)}
                    />
                    <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[120px] overflow-hidden">
                      <button
                        className="w-full text-left px-3 py-2 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                        onClick={() => {
                          doRename(name);
                          setOpenMenu(null);
                        }}
                      >
                        Rename
                      </button>
                      <button
                        className="w-full text-left px-3 py-2 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                        onClick={() => {
                          doExport(name);
                          setOpenMenu(null);
                        }}
                      >
                        Export
                      </button>
                      <button
                        className="w-full text-left px-3 py-2 text-sm font-medium hover:bg-red-50 text-red-700 transition-colors"
                        onClick={() => {
                          doDelete(name);
                          setOpenMenu(null);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {files.length === 0 && (
          <div className="text-gray-400 text-sm">No files yet.</div>
        )}
      </div>

      {/* Download All button at the bottom */}
      <div className="shrink-0 pt-3 mt-3 border-t border-gray-200">
        <button
          className="w-full border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium hover:bg-gray-50 text-gray-700 rounded-lg transition-all shadow-sm hover:shadow"
          onClick={downloadAll}
          title="Download all files as neo-workspace.zip"
        >
          Download All
        </button>
      </div>
    </div>
  );
}
