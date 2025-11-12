"use client";
import dynamic from "next/dynamic";
const MonacoEditor = dynamic(() => import("@/components/Editor/MonacoEditor"), {
  ssr: false,
});
import {
  EditorStateProvider,
  useEditorState,
} from "@/components/Editor/EditorState";
import TopBar from "@/components/Layout/TopBar";
import ConsolePanel from "@/components/Console/Panel";
import SideNav from "@/components/Layout/SideNav";
import SidePanel from "@/components/Layout/SidePanel";

function MainContent() {
  const { sidebarOpen } = useEditorState();

  return (
    <div className="flex h-screen w-screen bg-gray-50 text-gray-900 relative">
      {/* LEFT: fixed rail - positioned on top of SidePanel */}
      <SideNav />
      {/*LEFT PANEL: opens when a tab os selected */}
      <SidePanel />
      {/*CENTER: editor ( with TopBar and Console)*/}
      <div
        className={`flex min-w-0 flex-1 flex-col bg-white ${
          !sidebarOpen ? "ml-[100px]" : ""
        }`}
      >
        <TopBar />

        {/* EDITOR fills remaining verticle space above console*/}
        <div className="min-h-0 flex-1 p-3 bg-gray-50/50">
          <MonacoEditor />
        </div>
        {/*CONSOLE fills bottom verticle space*/}
        <ConsolePanel />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <EditorStateProvider>
      <main style={{ padding: 16 }}>
        <MainContent />
      </main>
    </EditorStateProvider>
  );
}
