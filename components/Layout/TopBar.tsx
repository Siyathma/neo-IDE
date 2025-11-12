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
import { startRun, stopRun, isRunning as getRunning } from "@/lib/executor";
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
    setRunning,
  } = useEditorState();

  const handleRunToggle = () => {
    if (!getRunning()) {
      setRunning(true);
      startRun(code, fileName, () => setRunning(false));
    } else {
      stopRun(() => setRunning(false));
    }
  };

  //todo: wire these when storage & downloads are added
  const handleSave = () => {
    writeFile(fileName, code);
    markDirty(false);
  };

  const handleOpenProject = () => {
    setSidebarTab("project");
    setSidebarOpen(true);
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
    <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2.5 shadow-sm">
      {/* project title + file name + dirty indicator */}
      <div className="flex items-center gap-2 mr-auto">
        <div className="text-sm font-semibold text-gray-700">
          {projectTitle}
        </div>
        <span className="text-xs text-gray-400">•</span>
        <div className="text-xs font-mono text-gray-600">{fileName}</div>
        {dirty && (
          <div
            title="Unsaved Changes"
            className="ml-1.5 h-2 w-2 rounded-full bg-amber-500 shadow-sm"
          />
        )}
      </div>

      {/* run/stop button */}
      <button
        onClick={handleRunToggle}
        className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-all shadow-sm hover:shadow ${
          isRunning
            ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
            : "border-green-300 bg-green-50 text-green-700 hover:bg-green-100"
        }`}
      >
        {isRunning ? "⏹ Stop" : "▶ Run"}
      </button>

      {/* save button */}
      <button
        onClick={handleSave}
        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all shadow-sm hover:shadow"
      >
        Save
      </button>

      {/* quick export */}
      <button
        onClick={handleDownloadPy}
        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all shadow-sm hover:shadow"
      >
        Export .py
      </button>

      {/* Zoom controls */}
      <div className="ml-2 flex items-center">
        <div className="flex items-center bg-[#cde4ff] opacity-50 rounded-full overflow-hidden">
          <button
            onClick={zoomOut}
            title="Zoom out (Ctrl/⌘ -)"
            className="px-3 py-1.5 flex items-center justify-center hover:bg-[#bed8f6] transition-colors"
          >
            <svg
              className="w-4 h-4 text-[#5291d9]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <div className="w-px h-6 bg-[#5291d9]"></div>
          <button
            onClick={zoomIn}
            title="Zoom in (Ctrl/⌘ +)"
            className="px-3 py-1.5 flex items-center justify-center hover:bg-[#bed8f6] transition-colors"
          >
            <svg
              className="w-4 h-4 text-[#5291d9]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <div className="w-px h-6 bg-[#5291d9]"></div>
          <button
            onClick={zoomReset}
            title="Reset zoom (Ctrl/⌘ 0)"
            className="px-3 py-1.5 flex items-center justify-center hover:bg-[#bed8f6] transition-colors text-sm text-[#5291d9] font-medium"
          >
            100%
          </button>
        </div>
      </div>
    </div>
  );
}
