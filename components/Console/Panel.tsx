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
    const unsub = subscribeConsole((line) => {
      if (!live) return;
      setLines((prev) => [...prev, line]);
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
        className="fixed bottom-4 left-4 rounded-full border px-3 py-1 text-sm bg-black/50 text-white"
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
    <div className="border-t">
      {/* header */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="font-medium">Console</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLive((v) => !v)}
            className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
            title="Toggle live append & autoscroll"
          >
            {live ? "Live" : "Paused"}
          </button>
          {/* Filter placeholder for later */}
          <button
            onClick={handleCopy}
            className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
            title="Copy all"
          >
            Copy
          </button>
          <button
            onClick={handleClear}
            className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
            title="Clear"
          >
            Clear
          </button>
          <button
            onClick={() => collapseConsole(true)}
            className="rounded border px-3 py-1 text-sm hover:bg-zinc-100"
            title="Collapse console"
          >
            Hide
          </button>
        </div>
      </div>

      {/* body */}
      <div
        ref={scrollerRef}
        className="h-[22vh] overflow-auto px-3 pb-3 font-mono text-sm"
        style={{ whiteSpace: "pre-wrap" }}
      >
        {lines.length === 0 ? (
          <div className="text-zinc-500">Console output will appear here…</div>
        ) : (
          lines.map((ln, i) => <div key={i}>{ln}</div>)
        )}
      </div>
    </div>
  );
}
