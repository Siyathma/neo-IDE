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
      className="rounded-lg border border-gray-200 p-3 hover:bg-gray-50 cursor-grab active:cursor-grabbing bg-white shadow-sm transition-all"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/x-neo-snippet", snippet.code);
        e.dataTransfer.setData("text/plain", snippet.code);
        e.dataTransfer.effectAllowed = "copy";
      }}
      title="Drag this onto the editor"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="font-medium text-gray-700">{snippet.title}</div>
        <button
          className="border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium rounded-lg hover:bg-gray-50 text-gray-700 transition-all shadow-sm hover:shadow"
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
      {snippet.description && (
        <div className="text-xs text-gray-500 mb-2">{snippet.description}</div>
      )}
      <pre className="bg-gray-100 rounded-lg p-2.5 text-xs overflow-auto text-gray-900 shadow-sm">
        {snippet.code}
      </pre>
    </div>
  );
}
