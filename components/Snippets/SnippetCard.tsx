//reusable draggable card

"use client";
import React from "react";

export type Snippet = {
  id: string;
  title: string;
  description?: string;
  code: string;
};

export default function SnippetCard({ snippet }: { snippet: Snippet }) {
  return (
    <div
      className="rounded border border-gray-200 p-3 hover:bg-gray-50 cursor-grab active:cursor-grabbing bg-white"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/x-neo-snippet", snippet.code);
        e.dataTransfer.setData("text/plain", snippet.code);
        e.dataTransfer.effectAllowed = "copy";
      }}
      title="Drag this onto the editor"
    >
      <div className="font-medium text-gray-700">{snippet.title}</div>
      {snippet.description && (
        <div className="text-xs text-gray-500 mt-1">{snippet.description}</div>
      )}
      <div className="mt-2 text-[11px] font-mono text-gray-600 line-clamp-2">
        {snippet.code}
      </div>
      {/* Optional fallback button for keyboard users */}
      <div className="mt-2">
        <button
          className="border border-gray-300 px-2 py-1 text-xs hover:bg-gray-100 text-gray-700 rounded"
          onClick={() => {
            // fire a custom event so MonacoEditor can handle insertion
            window.dispatchEvent(
              new CustomEvent("neo:insertSnippet", { detail: snippet.code })
            );
          }}
        >
          Insert
        </button>
      </div>
    </div>
  );
}
