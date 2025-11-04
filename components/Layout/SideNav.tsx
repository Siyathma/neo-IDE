"use client";

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";

type Tab = "reference" | "api" | "project";

const items: { key: Tab; label: string; icon: string }[] = [
  { key: "reference", label: "Reference", icon: "📖" },
  { key: "api", label: "API", icon: "🧩" },
  { key: "project", label: "Project", icon: "💼" },
];

export default function SideNav() {
  const { sidebarTab, setSidebarTab, setSidebarOpen } = useEditorState();

  const openTab = (t: Tab) => {
    setSidebarTab(t);
    setSidebarOpen(true);
  };

  return (
    <nav
      className="flex h-full w-[72px] flex-col items-center gap-2 rounded-lg bg-gradient-to-b from-[#cde4ff] to-[#cde4ff]-400 py-3 border border-white shadow-lg "
      aria-label="Sidebar"
    >
      {items.map((it) => {
        const active = sidebarTab === it.key;
        return (
          <button
            key={it.key}
            onClick={() => openTab(it.key)}
            className={`relative flex h-12 w-12 flex-col items-center justify-center text-xs transition-all duration-300 ease-out overflow-visible
              ${
                active
                  ? "bg-white shadow-lg shadow-purple-200/50"
                  : "text-white/90 hover:bg-white/10 rounded-lg"
              }`}
            style={
              active
                ? {
                    borderRadius: "12px",
                    marginRight: "-10px",
                    paddingRight: "10px",
                    clipPath:
                      'path("M0,12 Q0,0 12,0 H48 Q60,0 72,6 Q80,12 80,20 Q80,28 72,34 Q60,40 48,40 H12 Q0,40 0,28 Z")',
                  }
                : {}
            }
            title={it.label}
          >
            <div className={`text-base ${active ? "text-purple-600" : ""}`}>
              {it.icon}
            </div>
            <div
              className={`leading-none ${
                active ? "text-purple-600 font-medium" : ""
              }`}
            >
              {it.label === "Reference"
                ? "Ref"
                : it.label === "Project"
                ? "Proj"
                : "API"}
            </div>
          </button>
        );
      })}

      {/* spacer */}
      <div className="flex-1" />

      {/* Optional: explicit "open panel" button if you ever close it from elsewhere */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="mt-auto h-8 w-12 rounded-lg text-sm text-white hover:bg-white/10"
        title="Open panel"
      >
        »
      </button>
    </nav>
  );
}
