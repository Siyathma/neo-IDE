"use client";
import React from "react";
import { useEditorState } from "@/components/Editor/EditorState";
import { subscribeConsole } from "@/lib/consoleBus";

export default function ConsolePanel() {
  const { isConsoleCollapsed, collapseConsole } = useEditorState();
  const [live, setLive] = React.useState(true);
  const [lines, setLines] = React.useState<string[]>([]);
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);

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

  if (isConsoleCollapsed) {
    //floating restore pill
    return (
      <button
        onClick={() => collapseConsole(false)}
        className="fixed bottom-4 left-4 rounded-full border border-violet-600 px-3 py-1 text-sm bg-violet-600 text-white hover:bg-violet-700"
      >
        Console
      </button>
    );
  }

  const handleClear = () => setLines([]);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join(""));
    } catch {}
  };

  return (
    <div className="border-t border-gray-200 bg-white">
      {/* header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
        <div className="font-medium text-gray-700">Console</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLive((v) => !v)}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
            title="Toggle live append & autoscroll"
          >
            {live ? "Live" : "Paused"}
          </button>
          {/* Filter placeholder for later */}
          <button
            onClick={handleCopy}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
            title="Copy all"
          >
            Copy
          </button>
          <button
            onClick={handleClear}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
            title="Clear"
          >
            Clear
          </button>
          <button
            onClick={() => collapseConsole(true)}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 text-gray-700"
            title="Collapse console"
          >
            Hide
          </button>
        </div>
      </div>

      {/* body */}
      <div
        ref={scrollerRef}
        className="h-[22vh] overflow-auto px-3 pb-3 font-mono text-sm bg-white text-gray-900"
        style={{ whiteSpace: "pre-wrap" }}
      >
        {lines.length === 0 ? (
          <div className="text-gray-400">Console output will appear here…</div>
        ) : (
          lines.map((ln, i) => (
            <div key={i} className="text-gray-900">
              {ln}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
