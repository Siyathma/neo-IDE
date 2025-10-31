"use client";
import dynamic from "next/dynamic";
const MonacoEditor = dynamic(() => import("@/components/Editor/MonacoEditor"), {
  ssr: false,
});
import { EditorStateProvider } from "@/components/Editor/EditorState";
import TopBar from "@/components/Layout/TopBar";
import ConsolePanel from "@/components/Console/Panel";
import SideNav from "@/components/Layout/SideNav";
import SidePanel from "@/components/Layout/SidePanel";

export default function Home() {
  return (
    <EditorStateProvider>
      <main style={{ padding: 16 }}>
        <div className="flex h-screen w-screen bg-black/60 text-zinc-100">
        {/* LEFT: fixed rail */}
        <SideNav />
        {/*LEFT PANEL: opens when a tab os selected */}
        <SidePanel />
        {/*CENTER: editor ( with TopBar and Console)*/}
        <div className="flex min-w-0 flex-1 flex-col">
        <h1>Magicbit Neo Python IDE (MVP)</h1>
        <TopBar />

        {/* EDITOR fills remaining verticle space above console*/}
        <div className="min-h-0 flex-1 p-3">
        <MonacoEditor />
        </div>
        {/*CONSOLE fills bottom verticle space*/}
        <ConsolePanel />
        </div>
        </div>
      </main>
    </EditorStateProvider>
  );
}
