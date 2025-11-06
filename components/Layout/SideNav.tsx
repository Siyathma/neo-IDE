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
  const { sidebarTab, setSidebarTab, sidebarOpen, setSidebarOpen } =
    useEditorState();

  const openTab = (t: Tab) => {
    setSidebarTab(t);
    setSidebarOpen(true);
  };

  return (
    <nav
      className={
        "absolute left-0 top-0 bottom-0 flex w-[100px] flex-col items-center justify-center bg-[#cde4ff] gap-2 rounded-lg overflow-hidden z-30 pl-2"
      }
      aria-label="Sidebar"
    >
      {items.map((it) => {
        const active = sidebarTab === it.key;
        return (
          <button
            key={it.key}
            onClick={() => openTab(it.key)}
            className={`relative flex flex-col items-center justify-center text-xs transition-all duration-300 ease-out bg-transparent
              ${
                active
                  ? "h-[56px] w-full"
                  : "h-12 w-full text-white/90 hover:bg-white/10 rounded-lg"
              }
              ${
                it.key === "reference" || it.key === "api"
                  ? "-mt-2"
                  : it.key === "project"
                  ? "mt-84"
                  : ""
              }`}
            title={it.label}
          >
            {active && (
              <div
                className="absolute top-0 bottom-0 bg-[#F8F9FC] shadow-lg shadow-purple-200/50"
                style={{
                  left: "0px",
                  width: "110px",
                  clipPath:
                    'path("M14 0 A14 14 0 0 0 6 14 L6 42 A14 14 0 0 0 14 56 L110 56 L110 0 Z")',
                  borderRadius: "16px",
                  zIndex: 0,
                }}
              />
            )}
            <div
              className={`text-base relative ${
                active ? "z-10 text-[#5a6470]" : ""
              }`}
            >
              {it.icon}
            </div>
            <div
              className={`leading-none relative ${
                active ? "z-10 text-800 text-[#5a6470] font-semibold" : ""
              }`}
            >
              {it.label}
            </div>
          </button>
        );
      })}

      {/* Expand button - clipped to right edge when panel is collapsed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="absolute right-0 top-2 px-3 py-1.5 bg-gray-100 border border-gray-200 border-l-0 flex items-center justify-center hover:bg-gray-200 transition-colors rounded-l-lg"
          style={{ clipPath: "inset(0 -1px 0 0)" }}
          title="Expand panel"
        >
          <svg
            className="w-5 h-5 text-gray-800"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
          >
            {/* Vertical bar on left */}
            <line x1="4" y1="4" x2="4" y2="20" strokeLinecap="round" />
            {/* Right arrow pointing from the bar */}
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h8M12 8l4 4-4 4"
            />
          </svg>
        </button>
      )}
    </nav>
  );
}
