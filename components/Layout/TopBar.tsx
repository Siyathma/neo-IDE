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
    <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-3 py-2">
      {/* project title + file name + dirty indicator */}
      <div className="flex items-center gap-2 mr-auto">
        <div className="text-sm font-medium text-gray-700">{projectTitle}</div>
        <span className="text-xs text-gray-400">•</span>
        <div className="text-xs text-gray-600">{fileName}</div>
        {dirty && (
          <div
            title="Unsaved Changes"
            className="ml-1 h-2 w-2 rounded-full bg-amber-500"
          />
        )}
      </div>

      {/* run/stop button */}
      <button
        onClick={handleRunToggle}
        className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
      >
        {isRunning ? "⏹ Stop" : "▶ Run"}
      </button>

      {/* save / open project buttons */}
      <button
        onClick={handleSave}
        className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
      >
        Save
      </button>
      <button
        onClick={handleOpenProject}
        className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
      >
        Open File
      </button>

      {/* quick export */}
      <button
        onClick={handleDownloadPy}
        className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
      >
        Export .py
      </button>

      {/* Zoom controls */}
      <div className="ml-2 flex items-center gap-1">
        <button
          onClick={zoomOut}
          title="Zoom out (Ctrl/⌘ -)"
          className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50 text-gray-700"
        >
          −
        </button>
        <button
          onClick={zoomIn}
          title="Zoom in (Ctrl/⌘ +)"
          className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50 text-gray-700"
        >
          +
        </button>
        <button
          onClick={zoomReset}
          title="Reset zoom (Ctrl/⌘ 0)"
          className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50 text-gray-700"
        >
          100%
        </button>
      </div>
    </div>
  );
}
