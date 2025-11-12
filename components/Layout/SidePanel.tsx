"use client";

import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import ReferencePanel from "@/components/Panels/ReferencePanel";
import ApiPanel from "@/components/Panels/ApiPanel";
import FilesPanel from "@/components/Panels/FilesPanel";

export default function SidePanel() {
  const { sidebarTab, sidebarOpen, setSidebarOpen } = useEditorState();
  const [isSearchExpanded, setIsSearchExpanded] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const title =
    sidebarTab === "reference"
      ? "Reference"
      : sidebarTab === "api"
      ? "API"
      : "Project";

  const handleSearchClick = () => {
    setIsSearchExpanded(true);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const handleSearchBlur = () => {
    if (!searchQuery) {
      setIsSearchExpanded(false);
    }
  };

  // Clear search when switching to project panel
  React.useEffect(() => {
    if (sidebarTab === "project") {
      setSearchQuery("");
      setIsSearchExpanded(false);
    }
  }, [sidebarTab]);

  // If collapsed, don't show anything
  if (!sidebarOpen) {
    return null;
  }

  return (
    <aside
      className="h-full w-[340px] rounded-lg bg-[#F8F9FC] border-r-8 border-white z-10 ml-[100px] relative"
      aria-label={`${title} panel`}
    >
      {/* header with search button - only for reference and api panels */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#F8F9FC] min-h-[42px]">
        {(sidebarTab === "reference" || sidebarTab === "api") && (
          <>
            {isSearchExpanded ? (
              <div
                className="relative flex items-center"
                style={{ width: "calc(100% - 60px)" }}
              >
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={handleSearchBlur}
                  placeholder="Search..."
                  className="w-full pl-3 pr-9 py-1.5 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  autoFocus
                />
                <svg
                  className="absolute right-3 w-4 h-4 text-gray-400 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            ) : (
              <button
                onClick={handleSearchClick}
                className="w-8 h-8 rounded-full bg-[#C4B5FD] flex items-center justify-center hover:bg-[#A78BFA] transition-colors"
                title="Search"
              >
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            )}
          </>
        )}
      </div>

      {/* Collapse button - clipped to right edge with open right corners */}
      <button
        onClick={() => setSidebarOpen(false)}
        className="absolute right-0 top-2 px-3 py-1.5 bg-white border border-white border-l-0 flex items-center justify-center hover:bg-gray-200 transition-colors rounded-l-lg"
        style={{ clipPath: "inset(0 -1px 0 0)" }}
        title="Collapse panel"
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
          {/* Left arrow pointing from the bar */}
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 12h8M12 8l-4 4 4 4"
          />
        </svg>
      </button>

      {/* body */}
      <div
        className={`${
          sidebarTab === "project"
            ? "h-[calc(100%-50px)] flex flex-col p-3"
            : "h-[calc(100%-50px)] overflow-auto p-3"
        } text-sm`}
      >
        {sidebarTab === "reference" && (
          <ReferencePanel searchQuery={searchQuery} />
        )}
        {sidebarTab === "api" && <ApiPanel searchQuery={searchQuery} />}
        {sidebarTab === "project" && <FilesPanel />}
      </div>
    </aside>
  );
}
