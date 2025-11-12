"use client";
import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import { subscribeConsole } from "@/lib/consoleBus";

export default function ConsolePanel() {
  const {
    isConsoleCollapsed,
    collapseConsole,
    consoleHeight,
    setConsoleHeight,
  } = useEditorState();
  const [live, setLive] = React.useState(true);
  const [lines, setLines] = React.useState<string[]>([]);
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const resizeRef = React.useRef<HTMLDivElement | null>(null);
  const isResizingRef = React.useRef(false);

  //subscribe to append events
  React.useEffect(() => {
    const unsub = subscribeConsole((msg) => {
      if (!live) return;
      if (typeof msg === "object" && (msg as any).__clear__) {
        setLines([]);
        return;
      }
      if (!live) return;
      setLines((prev) => [...prev, String(msg)]);
    });
    return () => {
      unsub();
    };
  }, [live]);

  //autoscroll when live
  React.useEffect(() => {
    if (!live) return;
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, live]);

  // Resize handler
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      e.preventDefault();
      const windowHeight = window.innerHeight;
      const mouseY = e.clientY;
      // Calculate height from bottom of viewport
      const heightFromBottom = windowHeight - mouseY;
      // Convert to viewport height percentage
      const newHeight = (heightFromBottom / windowHeight) * 100;
      const clampedHeight = Math.max(10, Math.min(80, newHeight));
      setConsoleHeight(clampedHeight);
    };

    const handleMouseUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    // Always listen, but only act when isResizingRef is true
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [setConsoleHeight]);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  };

  const handleClear = () => setLines([]);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join(""));
    } catch {}
  };

  return (
    <div
      className="bg-white shadow-sm"
      style={{ height: isConsoleCollapsed ? "auto" : `${consoleHeight}vh` }}
    >
      {/* Top border with resize handle - only show when not collapsed */}
      {!isConsoleCollapsed && (
        <div
          ref={resizeRef}
          onMouseDown={handleResizeStart}
          className="h-1.5 w-full cursor-row-resize relative group border-t border-white"
          title="Drag to resize console"
        >
          <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-purple-200/60 to-purple-300/40 group-hover:from-purple-300/70 group-hover:to-purple-400/50 transition-all flex items-center justify-center">
            {/* Three horizontal dots */}
            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-80 transition-opacity">
              <div className="w-1 h-1 rounded-full bg-gray-500"></div>
              <div className="w-1 h-1 rounded-full bg-gray-500"></div>
              <div className="w-1 h-1 rounded-full bg-gray-500"></div>
            </div>
          </div>
        </div>
      )}
      {/* header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-200 bg-gray-50/50">
        <div className="font-semibold text-gray-700">Console</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLive((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-all shadow-sm hover:shadow ${
              live
                ? "border-green-300 bg-green-50 text-green-700 hover:bg-green-100"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
            title="Toggle live append & autoscroll"
          >
            {live ? "Live" : "Paused"}
          </button>
          {/* Filter placeholder for later */}
          <button
            onClick={handleCopy}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all shadow-sm hover:shadow"
            title="Copy all"
          >
            Copy
          </button>
          <button
            onClick={handleClear}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all shadow-sm hover:shadow"
            title="Clear"
          >
            Clear
          </button>
          <button
            onClick={() => collapseConsole(!isConsoleCollapsed)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all shadow-sm hover:shadow flex items-center justify-center"
            title={isConsoleCollapsed ? "Expand console" : "Collapse console"}
          >
            {isConsoleCollapsed ? (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.5 15.75l7.5-7.5 7.5 7.5"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* body - only show when not collapsed */}
      {!isConsoleCollapsed && (
        <div
          ref={scrollerRef}
          className="overflow-auto px-4 py-3 font-mono text-sm bg-gray-50/30 text-gray-900"
          style={{
            whiteSpace: "pre-wrap",
            height: `calc(${consoleHeight}vh - 49px)`, // subtract header height
          }}
        >
          {lines.length === 0 ? (
            <div className="text-gray-400 italic">
              Console output will appear here…
            </div>
          ) : (
            lines.map((ln, i) => (
              <div key={i} className="text-gray-900">
                {ln}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
