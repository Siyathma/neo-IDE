'use client';

export default function ApiPanel() {
    return (
      <div className="space-y-2">
        <div className="font-medium">Modules</div>
        <ul className="list-disc pl-5 space-y-1">
          <li>neo (board APIs)</li>
          <li>math</li>
          <li>random</li>
          <li>time</li>
        </ul>
        <p className="text-xs text-zinc-400">
          (Later: load from <code>public/apis.json</code>.)
        </p>
      </div>
    );
  }