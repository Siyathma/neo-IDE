'use client';

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import ReferencePanel from "@/components/Panels/ReferencePanel";
import ApiPanel from "@/components/Panels/ApiPanel";
import FilesPanel from "@/components/Panels/FilesPanel";

export default function SidePanel() {
    const {sidebarTab, sidebarOpen, setSidebarOpen} = useEditorState();

    if (!sidebarOpen) return null;

    const title = 
    sidebarTab === 'reference' ? 'Reference' : 
    sidebarTab === 'api' ? 'API' :
    'Project';

    return (
        <aside
      className="h-full w-[340px] border-r bg-black/30 backdrop-blur-sm"
      aria-label={`${title} panel`}
    >
      {/* header */}
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="text-sm font-semibold">{title}</div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded border px-2 py-1 text-sm hover:bg-white/10"
          title="Close panel"
        >
          ✕
        </button>
      </div>

      {/* body */}
      <div className="h-[calc(100%-42px)] overflow-auto p-3 text-sm">
        {sidebarTab === 'reference' && <ReferencePanel />}
        {sidebarTab === 'api'       && <ApiPanel />}
        {sidebarTab === 'project'  && <FilesPanel />}
      </div>
    </aside>
    )
}