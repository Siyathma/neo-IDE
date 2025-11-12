"use client";

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";

type Tab = "reference" | "api" | "project";

const items: { key: Tab; label: string; iconPath: string }[] = [
  { key: "reference", label: "Reference", iconPath: "/reference.svg" },
  { key: "api", label: "API", iconPath: "/api.svg" },
  { key: "project", label: "Project", iconPath: "/project.svg" },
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
        "absolute left-0 top-0 bottom-0 flex w-[100px] flex-col items-center justify-center bg-[#cde4ff] gap-4 rounded-lg overflow-hidden z-30 pl-2"
      }
      aria-label="Sidebar"
    >
      {items.map((it) => {
        const active = sidebarTab === it.key;
        return (
          <button
            key={it.key}
            onClick={() => openTab(it.key)}
            className={`relative flex flex-col items-center justify-center text-xs transition-all duration-300 ease-out bg-transparent gap-1.5
              ${
                active
                  ? "h-[56px] w-full"
                  : "h-12 w-full hover:bg-[#b8d9ff] rounded-lg transition-colors duration-150"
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
              className={`relative flex items-center justify-center ${
                active ? "z-10" : ""
              }`}
            >
              <img
                src={it.iconPath}
                alt={it.label}
                className={`w-6 h-6 ${
                  active
                    ? "opacity-100"
                    : "opacity-100 brightness-0 saturate-100"
                }`}
                style={{
                  filter: active
                    ? "none"
                    : "brightness(0) saturate(100%) invert(75%) sepia(20%) saturate(1500%) hue-rotate(190deg) brightness(95%) contrast(90%)",
                }}
              />
            </div>
            <div
              className={`leading-none relative ${
                active
                  ? "z-10 text-[#5a6470] font-semibold"
                  : "text-[#8bb0d9] font-medium"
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
          className="absolute right-0 top-2 px-3 py-1.5 bg-white border border-white border-l-0 flex items-center justify-center hover:bg-gray-200 transition-colors rounded-l-lg"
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
