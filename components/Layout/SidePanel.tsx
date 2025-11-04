"use client";

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import ReferencePanel from "@/components/Panels/ReferencePanel";
import ApiPanel from "@/components/Panels/ApiPanel";
import FilesPanel from "@/components/Panels/FilesPanel";

export default function SidePanel() {
  const { sidebarTab, sidebarOpen, setSidebarOpen } = useEditorState();

  if (!sidebarOpen) return null;

  const title =
    sidebarTab === "reference"
      ? "Reference"
      : sidebarTab === "api"
      ? "API"
      : "Project";

  return (
    <aside
      className="h-full w-[340px] rounded-lg bg-[#F8F9FC] border-2 border-white shadow-lg shadow-blue-200/50"
      aria-label={`${title} panel`}
    >
      {/* header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2 bg-white">
        <div className="text-sm font-semibold text-gray-700">{title}</div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded border px-2 py-1 text-sm hover:bg-gray-100 text-gray-700"
          title="Close panel"
        >
          ✕
        </button>
      </div>

      {/* body */}
      <div className="h-[calc(100%-42px)] overflow-auto p-3 text-sm">
        {sidebarTab === "reference" && <ReferencePanel />}
        {sidebarTab === "api" && <ApiPanel />}
        {sidebarTab === "project" && <FilesPanel />}
      </div>
    </aside>
  );
}
