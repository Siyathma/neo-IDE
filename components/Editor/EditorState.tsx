"use client";
import React from "react";
import { readFile, writeFile } from "@/lib/files";
import { startRun, stopRun, isRunning as getRunning } from "@/lib/executor";

const DEFAULT_CODE = 'print("Hello Neo!")\n';

type Ctx = {
  //state
  projectTitle: string;
  fileName: string;
  isRunning: boolean;
  fontSize: number;
  dirty: boolean;
  isSimulatorCollapsed: boolean;
  isConsoleCollapsed: boolean;
  consoleHeight: number;
  code: string;
  activeProjectId: string | null;
  sidebarOpen: boolean;
  sidebarTab: "reference" | "api" | "project";

  //actions
  setProjectTitle: (s: string) => void;
  setFileName: (s: string) => void;
  setRunning: (b: boolean) => void;
  toggleRun: () => void;
  setActiveProjectId: (id: string | null) => void;

  setSidebarOpen: (b: boolean) => void;
  setSidebarTab: (t: "reference" | "api" | "project") => void;

  setFontSize: (n: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomReset: () => void;

  markDirty: (b: boolean) => void;

  collapseSimulator: (b: boolean) => void;
  collapseConsole: (b: boolean) => void;
  setConsoleHeight: (h: number) => void;

  openProject: () => void;

  setCode: (s: string) => void;
};

const EditorCtx = React.createContext<Ctx | null>(null);

export function EditorStateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projectTitle, setProjectTitle] = React.useState("Untitled Project");
  const [fileName, setFileName] = React.useState<string>("main.py");
  const [isRunning, setRunning] = React.useState(false);
  const [dirty, setDirty] = React.useState<boolean>(false);
  const [isSimulatorCollapsed, collapseSimulator] = React.useState(false);
  const [isConsoleCollapsed, collapseConsole] = React.useState(false);
  const [consoleHeight, setConsoleHeight] = React.useState<number>(() => {
    if (typeof window === "undefined") return 22; // 22vh default
    const saved = window.localStorage.getItem("neo:consoleHeight");
    return saved ? Math.max(10, Math.min(80, Number(saved))) : 22; // clamp 10-80vh
  });
  const [code, setCode] = React.useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = React.useState<string | null>(
    null
  );

  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [sidebarTab, setSidebarTab] = React.useState<
    "reference" | "api" | "project"
  >("reference");

  //font size: load once from localStorage, default 14
  const [fontSize, setFontSize] = React.useState<number>(() => {
    if (typeof window === "undefined") return 14;
    const saved = window.localStorage.getItem("neo:fontSize");
    return saved ? Math.max(10, Math.min(28, Number(saved))) : 14;
    //clamp 10-28
  });

  React.useEffect(() => {
    const initial = readFile("main.py");
    setCode(initial || DEFAULT_CODE);
    markDirty(false);
  }, []);

  // autosave every 5s while dirty
  React.useEffect(() => {
    if (!dirty) return;
    const id = setInterval(() => {
      writeFile(fileName, code ?? "");
      markDirty(false);
    }, 5000);
    return () => clearInterval(id);
  }, [dirty, fileName, code]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("neo:fontSize", String(fontSize));
    }
  }, [fontSize]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("neo:consoleHeight", String(consoleHeight));
    }
  }, [consoleHeight]);

  const zoomIn = () => setFontSize((n) => Math.min(28, n + 1));
  const zoomOut = () => setFontSize((n) => Math.max(10, n - 1));
  const zoomReset = () => setFontSize(14);

  const toggleRun = () => setRunning((r) => !r);
  const markDirty = (b: boolean) => setDirty(b);

  const openProject = () => {
    //wire to project pages later
    console.log("open project clicked");
  };

  const handleRunToggle = () => {
    if (!getRunning()) {
      setRunning(true);
      startRun(code ?? "", fileName, () => setRunning(false));
    } else {
      stopRun(() => setRunning(false));
    }
  };

  const value: Ctx = {
    code: code ?? "",
    projectTitle,
    fileName,
    isRunning,
    fontSize,
    dirty,
    isSimulatorCollapsed,
    isConsoleCollapsed,
    consoleHeight,
    activeProjectId,
    sidebarOpen,
    sidebarTab,

    setCode,
    setProjectTitle,
    setFileName,
    setRunning,
    toggleRun,
    setActiveProjectId,
    setSidebarOpen,
    setSidebarTab,

    setFontSize,
    zoomIn,
    zoomOut,
    zoomReset,

    markDirty,

    collapseSimulator,
    collapseConsole,
    setConsoleHeight,

    openProject,
  };

  return <EditorCtx.Provider value={value}>{children}</EditorCtx.Provider>;
}

export function useEditorState() {
  const ctx = React.useContext(EditorCtx);
  if (!ctx)
    throw new Error(
      "useEditorState must be used within an EditorStateProvider"
    );
  return ctx;
}
