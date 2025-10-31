'use client'

import React from "react"
import { useEditorState } from "@/components/Editor/EditorState"

type Tab = 'reference' | 'api' | 'project';

const items: {key: Tab; label: string; icon: string}[] = [
    {key: 'reference', label: 'Reference', icon: '📖'},
    {key: 'api', label: 'API', icon: '🧩'},
    {key: 'project', label: 'Project', icon: '💼'},
];

export default function SideNav() {
    const{sidebarTab, setSidebarTab, setSidebarOpen} = useEditorState();

    const openTab = (t: Tab) => {
        setSidebarTab(t);
        setSidebarOpen(true);
    };

    return (
        <nav
      className="flex h-full w-[72px] flex-col items-center gap-2 border-r bg-black/40 py-3"
      aria-label="Sidebar"
    >
      {items.map((it) => {
        const active = sidebarTab === it.key;
        return (
          <button
            key={it.key}
            onClick={() => openTab(it.key)}
            className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg border text-xs
              ${active ? 'bg-zinc-100 text-black' : 'text-zinc-200 hover:bg-white/10'}`}
            title={it.label}
          >
            <div className="text-base">{it.icon}</div>
            <div className="leading-none">{it.label === 'Reference' ? 'Ref' : it.label === 'projects' ? 'Proj' : 'API'}</div>
          </button>
        );
      })}

      {/* spacer */}
      <div className="flex-1" />

      {/* Optional: explicit "open panel" button if you ever close it from elsewhere */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="mt-auto h-8 w-12 rounded-lg border text-sm text-zinc-200 hover:bg-white/10"
        title="Open panel"
      >
        »
      </button>
    </nav>
    )
}