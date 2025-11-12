"use client";
import React from "react";
// fix this path/name to match your actual file:
import SnippetCard, { Snippet } from "@/components/Snippets/SnippetCard";

// 1) top-level categories (the screen you showed)
const CATEGORIES = [
  {
    id: "variables",
    title: "Variables",
    subtitle: "Keep track of data that changes",
    icon: "α",
  },
  {
    id: "display",
    title: "Display",
    subtitle: "The micro:bit's LED display…",
    icon: "☗",
  },
  {
    id: "buttons",
    title: "Buttons",
    subtitle: "Use button inputs in your code",
    icon: "🖱",
  },
  {
    id: "loops",
    title: "Loops",
    subtitle: "Count and repeat sets of…",
    icon: "↻",
  },
  {
    id: "logic",
    title: "Logic",
    subtitle: "Making decisions in code",
    icon: "⬇",
  },
  {
    id: "accelerometer",
    title: "Accelerometer",
    subtitle: "Detect gestures and movement",
    icon: "↺",
  },
  {
    id: "comments",
    title: "Comments",
    subtitle: "Explain your Python code",
    icon: "#",
  },
] as const;

// 2) snippets per category (second screen)
const SNIPPETS_BY_CATEGORY: Record<string, Snippet[]> = {
  variables: [
    {
      id: "var-basic",
      title: "Basic variable",
      description: "Declare and print",
      code: "score = 0\nprint(score)\n",
    },
    {
      id: "var-update",
      title: "Update variable",
      description: "Change the value",
      code: "count = 0\ncount = count + 1\nprint(count)\n",
    },
  ],
  display: [
    {
      id: "display-text",
      title: "Show text",
      description: "Scroll a message",
      code: "from microbit import display\n\ndisplay.scroll('Hello')\n",
    },
    {
      id: "display-icon",
      title: "Show icon",
      description: "Show built-in heart",
      code: "from microbit import display, Image\n\ndisplay.show(Image.HEART)\n",
    },
  ],
  buttons: [
    {
      id: "btn-a",
      title: "Button A pressed",
      description: "Check button A",
      code: "from microbit import button_a\n\nif button_a.is_pressed():\n    print('A pressed')\n",
    },
  ],
  loops: [
    {
      id: "loop-for",
      title: "For loop",
      description: "Repeat 5 times",
      code: "for i in range(5):\n    print(i)\n",
    },
    {
      id: "loop-while",
      title: "While loop",
      description: "Repeat until condition",
      code: "i = 0\nwhile i < 5:\n    print(i)\n    i += 1\n",
    },
  ],
  logic: [
    {
      id: "if-else",
      title: "If / else",
      description: "Branching logic",
      code: "x = 10\nif x > 5:\n    print('big')\nelse:\n    print('small')\n",
    },
  ],
  accelerometer: [
    {
      id: "accel-x",
      title: "Read X axis",
      description: "Get tilt on X",
      code: "from microbit import accelerometer\n\nx = accelerometer.get_x()\nprint(x)\n",
    },
  ],
  comments: [
    {
      id: "comment-line",
      title: "Comment line",
      description: "Explain your code",
      code: "# This is a comment\nprint('Hello')\n",
    },
  ],
};

export default function ReferencePanel({
  searchQuery = "",
}: {
  searchQuery?: string;
}) {
  // view: list = categories, detail = snippets in a category
  const [view, setView] = React.useState<"list" | "detail">("list");
  const [activeCat, setActiveCat] = React.useState<string | null>(null);

  const handleOpenCategory = (id: string) => {
    setActiveCat(id);
    setView("detail");
  };

  const handleBack = () => {
    setView("list");
    setActiveCat(null);
  };

  // Filter function
  const matchesSearch = (text: string) => {
    if (!searchQuery) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // -------------- LIST VIEW (your screenshot) --------------
  if (view === "list") {
    const filteredCategories = CATEGORIES.filter(
      (cat) =>
        matchesSearch(cat.title) ||
        (cat.subtitle && matchesSearch(cat.subtitle)) ||
        (SNIPPETS_BY_CATEGORY[cat.id] || []).some(
          (snip) =>
            matchesSearch(snip.title) ||
            (snip.description && matchesSearch(snip.description))
        )
    );

    return (
      <div className="space-y-3">
        <div>
          <div className="text-lg font-semibold text-gray-700">Reference</div>
        </div>

        {filteredCategories.length === 0 && searchQuery && (
          <div className="text-xs text-gray-500">
            No results found for "{searchQuery}"
          </div>
        )}

        {filteredCategories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => handleOpenCategory(cat.id)}
            className="flex w-full items-center justify-between gap-3 px-3 py-4 text-left hover:bg-gray-100/50 border-b border-gray-200 cursor-pointer transition-colors duration-150"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center text-lg">
                {cat.icon}
              </div>
              <div>
                <div className="font-semibold text-gray-700">{cat.title}</div>
                <div className="text-xs text-gray-500">{cat.subtitle}</div>
              </div>
            </div>
            <span className="text-xl text-gray-400">→</span>
          </div>
        ))}
      </div>
    );
  }

  // -------------- DETAIL VIEW (snippets) --------------
  const allSnippets = activeCat ? SNIPPETS_BY_CATEGORY[activeCat] || [] : [];
  const filteredSnippets = allSnippets.filter(
    (snip) =>
      !searchQuery ||
      matchesSearch(snip.title) ||
      (snip.description && matchesSearch(snip.description))
  );

  return (
    <div className="space-y-3">
      <button
        onClick={handleBack}
        className="text-sm text-gray-600 hover:underline"
      >
        ← Reference
      </button>

      {activeCat && (
        <div>
          <div className="text-lg font-semibold text-gray-700">
            {CATEGORIES.find((c) => c.id === activeCat)?.title}
          </div>
          {CATEGORIES.find((c) => c.id === activeCat)?.subtitle && (
            <div className="text-xs text-gray-500">
              {CATEGORIES.find((c) => c.id === activeCat)?.subtitle}
            </div>
          )}
        </div>
      )}

      {filteredSnippets.length === 0 && !searchQuery && (
        <div className="text-xs text-gray-500">
          No snippets for this category yet.
        </div>
      )}

      {filteredSnippets.length === 0 && searchQuery && (
        <div className="text-xs text-gray-500">
          No snippets found for "{searchQuery}"
        </div>
      )}

      {filteredSnippets.map((s) => (
        <SnippetCard key={s.id} snippet={s} />
      ))}
    </div>
  );
}
