"use client";
import React from "react";

type ApiSnippet = {
  title: string;
  code: string;
  description?: string;
};

type ApiModule = {
  id: string;
  title: string;
  subtitle?: string;
  snippets: ApiSnippet[];
};

// top-level modules (list view)
const API_MODULES: ApiModule[] = [
  {
    id: "gc",
    title: "gc",
    subtitle: "Control the garbage collector",
    snippets: [
      {
        title: "Collect",
        code: "import gc\ngc.collect()\n",
      },
      {
        title: "Free memory",
        code: "import gc\nprint(gc.mem_free())\n",
      },
    ],
  },
  {
    id: "log",
    title: "log",
    subtitle: "Log data to your micro:bit V2",
    snippets: [
      {
        title: "Basic log",
        code: "import log\nlog.add({'temp': 25})\n",
      },
    ],
  },
  {
    id: "math",
    title: "math",
    subtitle: "Mathematical functions",
    snippets: [
      {
        title: "Sqrt",
        code: "import math\nprint(math.sqrt(16))\n",
      },
      {
        title: "Pi",
        code: "import math\nprint(math.pi)\n",
      },
    ],
  },
  {
    id: "microbit",
    title: "microbit",
    subtitle: "Pins, images, sounds, temperature…",
    snippets: [
      {
        title: "Scroll text",
        code: "from microbit import display\ndisplay.scroll('Hello')\n",
      },
      {
        title: "Show heart",
        code: "from microbit import display, Image\ndisplay.show(Image.HEART)\n",
      },
    ],
  },
  {
    id: "machine",
    title: "machine",
    subtitle: "Low-level utilities",
    snippets: [
      {
        title: "Reset board",
        code: "import machine\nmachine.reset()\n",
      },
    ],
  },
];

export default function ApiPanel({
  searchQuery = "",
}: {
  searchQuery?: string;
}) {
  const [view, setView] = React.useState<"list" | "detail">("list");
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const openModule = (id: string) => {
    setActiveId(id);
    setView("detail");
  };

  const goBack = () => {
    setView("list");
    setActiveId(null);
  };

  // Filter function
  const matchesSearch = (text: string) => {
    if (!searchQuery) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // LIST VIEW (what you had, but prettier and clickable)
  if (view === "list") {
    const filteredModules = API_MODULES.filter(
      (mod) =>
        matchesSearch(mod.title) ||
        (mod.subtitle && matchesSearch(mod.subtitle)) ||
        mod.snippets.some(
          (snip) =>
            matchesSearch(snip.title) ||
            (snip.description && matchesSearch(snip.description))
        )
    );

    return (
      <div className="space-y-3">
        <div>
          <div className="text-lg font-semibold text-gray-700">API</div>
          <div className="text-xs text-gray-500">
            For usage and examples, see Reference
          </div>
        </div>

        {filteredModules.length === 0 && searchQuery && (
          <div className="text-xs text-gray-500">
            No results found for "{searchQuery}"
          </div>
        )}

        {filteredModules.map((mod) => (
          <div
            key={mod.id}
            onClick={() => openModule(mod.id)}
            className="flex w-full items-center justify-between gap-3 px-3 py-4 text-left hover:bg-gray-100/50 border-b border-gray-200 cursor-pointer transition-colors duration-150"
          >
            <div>
              <div className="font-semibold text-gray-700">{mod.title}</div>
              {mod.subtitle && (
                <div className="text-xs text-gray-500">{mod.subtitle}</div>
              )}
            </div>
            <span className="text-xl text-gray-400">→</span>
          </div>
        ))}

        <p className="text-xs text-gray-400">
          (Later: load from <code>public/api.json</code>.)
        </p>
      </div>
    );
  }

  // DETAIL VIEW
  const mod = API_MODULES.find((m) => m.id === activeId) || null;

  if (!mod) {
    // weird state → go back
    return (
      <div>
        <button
          onClick={goBack}
          className="text-sm text-gray-600 hover:underline"
        >
          ← API
        </button>
        <div className="mt-2 text-xs text-gray-500">Pick a module</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={goBack}
        className="text-sm text-gray-600 hover:underline"
      >
        ← API
      </button>

      <div>
        <div className="text-lg font-semibold text-gray-700">{mod.title}</div>
        {mod.subtitle && (
          <div className="text-xs text-gray-500">{mod.subtitle}</div>
        )}
      </div>

      <div className="space-y-2">
        {mod.snippets
          .filter(
            (snip) =>
              !searchQuery ||
              matchesSearch(snip.title) ||
              (snip.description && matchesSearch(snip.description))
          )
          .map((snip, idx) => (
            <div
              key={idx}
              className="rounded border border-gray-200 p-3 hover:bg-gray-50"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-neo-snippet", snip.code);
                e.dataTransfer.setData("text/plain", snip.code);
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="font-medium text-gray-700">{snip.title}</div>
                <button
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("neo:insertSnippet", {
                        detail: snip.code,
                      })
                    )
                  }
                  className="border border-gray-300 px-2 py-1 text-xs rounded hover:bg-gray-100 text-gray-700"
                >
                  Insert
                </button>
              </div>
              {snip.description && (
                <div className="text-xs text-gray-500 mb-2">
                  {snip.description}
                </div>
              )}
              <pre className="bg-gray-100 rounded p-2 text-xs overflow-auto text-gray-900">
                {snip.code}
              </pre>
            </div>
          ))}
        {mod.snippets.filter(
          (snip) =>
            !searchQuery ||
            matchesSearch(snip.title) ||
            (snip.description && matchesSearch(snip.description))
        ).length === 0 &&
          searchQuery && (
            <div className="text-xs text-gray-500">
              No snippets found for "{searchQuery}"
            </div>
          )}
      </div>
    </div>
  );
}
