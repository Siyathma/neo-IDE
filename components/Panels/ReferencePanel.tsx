'use client';

export default function ReferencePanel() {
    return (
        <div className="space-y-2">
      <div className="font-medium">Topics</div>
      <ul className="list-disc pl-5 space-y-1">
        <li>Variables</li>
        <li>Loops</li>
        <li>Logic</li>
        <li>Display</li>
        <li>Buttons</li>
      </ul>
      <p className="text-xs text-zinc-400">
        (We'll replace this with rich snippets & examples.)
      </p>
    </div>
    )
}