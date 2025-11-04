"use client";
import React from "react";
import loader from "@monaco-editor/loader";
import { useEditorState } from "@/components/Editor/EditorState";

const DEFAULT_CODE = 'print("Hello Neo!")\n';


export default function MonacoEditor() {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const editorRef = React.useRef<
    import("monaco-editor").editor.IStandaloneCodeEditor | null
  >(null);
  const isProgrammaticChangeRef = React.useRef(false);
  const pendingCodeRef = React.useRef<string | null>(null);
  const latestCodeRef = React.useRef<string | null>(null);
  const isInitialMount = React.useRef(true);
  const { code, fontSize, setCode, markDirty } = useEditorState();
  const{isRunning} = useEditorState();
  const[isDragOver, setIsDragOver] = React.useState(false);

  function insertText(text: string) {
    const ed = editorRef.current;
    if (!ed){
      //editor not ready yet-> queue append
      pendingCodeRef.current = (latestCodeRef.current || "") + text;
      return;
    }
    ed.focus();
    const selection = ed.getSelection()!;
    ed.pushUndoStop();
    ed.executeEdits("drop-snippet", [{range: selection, text, forceMoveMarkers: true}]);
    ed.pushUndoStop();
    const end = ed.getSelection()?.getEndPosition();
    if(end){
      ed.setPosition(end);
      ed.revealPositionInCenter(end, 1);
    }
  }


// Accept drag & drop onto the editor host
React.useEffect(() => {
  const host = hostRef.current;
  if (!host) return;

  const onDragEnter = (e: DragEvent) => {
    if (isRunning) return; //block drops while running
    setIsDragOver(true);
  };
  const onDragOver = (e: DragEvent) => {
    if (isRunning) return; 
    e.preventDefault(); //allow drop
    if(e.dataTransfer) e.dataTransfer.dropEffect = "copy";
  };
  const onDragLeave = (_e: DragEvent) => setIsDragOver(false);
  const onDrop = (e: DragEvent) => {
    setIsDragOver(false);
    if (isRunning) return;

    e.preventDefault();
    const dt = e.dataTransfer;
    if (!dt) return;

    const text = 
    dt.getData("application/x-neo-snippet") || dt.getData("text/plain") || "";

    if(!text) return;
    insertText(text);
  };

  
  host.addEventListener("dragenter", onDragEnter as any);
  host.addEventListener("dragover", onDragOver as any);
  host.addEventListener("dragleave", onDragLeave as any);
  host.addEventListener("drop", onDrop as any);
  return () => {
    host.removeEventListener("dragenter", onDragEnter as any);
    host.removeEventListener("dragover", onDragOver as any);
    host.removeEventListener("dragleave", onDragLeave as any);
    host.removeEventListener("drop", onDrop as any);
  };
}, [isRunning]);

// Keyboard-accessible Insert (from the button in SnippetCard)
React.useEffect(() => {
  const onInsert = (e: Event) => {
    const text = (e as CustomEvent<string>).detail;
    if (!text || isRunning) return;
    insertText(text);
  };
  window.addEventListener("neo:insertSnippet", onInsert as EventListener);
  return () => window.removeEventListener("neo:insertSnippet", onInsert as EventListener);
}, [isRunning]);

  // Keep latestCodeRef in sync with code (preserve empty strings after initial mount)
  React.useEffect(() => {
    if (isInitialMount.current) {
      latestCodeRef.current = code || DEFAULT_CODE;
      isInitialMount.current = false;
    } else {
      latestCodeRef.current = code ?? "";
    }
  }, [code]);

  React.useEffect(() => {
    // Point Monaco to its CDN-hosted workers (simple + Turbopack friendly)
    loader.config({
      paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.54.0/min/vs" },
    });

    let disposed = false;

    loader.init().then((monaco) => {
      if (!hostRef.current || disposed) return;

      // Use pending code if available, otherwise use latest code from ref
      const initialValue = pendingCodeRef.current || latestCodeRef.current || DEFAULT_CODE;
      pendingCodeRef.current = null;

      editorRef.current = monaco.editor.create(hostRef.current, {
        value: initialValue,
        language: "python",
        theme: "vs-light",
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 14,
      });

      // After editor is created, ensure it has the latest code
      // This handles the case where code changed during initialization
      if (editorRef.current && !disposed) {
        const latestCode = latestCodeRef.current ?? DEFAULT_CODE;
        const current = editorRef.current.getValue();
        if (current !== latestCode) {
          isProgrammaticChangeRef.current = true;
          const model = editorRef.current.getModel();
          if (model) editorRef.current.pushUndoStop();
          editorRef.current.setValue(latestCode);
          if (model) editorRef.current.pushUndoStop();
        }
      }

      //on change -> update context + dirty flag
      editorRef.current.onDidChangeModelContent(() => {
        if (isProgrammaticChangeRef.current) {
          isProgrammaticChangeRef.current = false;
          return;
        }
        const val = editorRef.current!.getValue();
        setCode(val);
        markDirty(true);
      });
    });

    return () => {
      disposed = true;
      editorRef.current?.dispose();
    };
  }, []);

  // When `code` changes because user switched files, replace editor text
  React.useEffect(() => {
    const ed = editorRef.current;
    
    if (!ed) {
      // Editor not ready yet, store pending code
      // Only use DEFAULT_CODE on initial mount
      pendingCodeRef.current = isInitialMount.current ? (code || DEFAULT_CODE) : (code ?? "");
      return;
    }

    // Only update if content actually differs (prevents interfering with user typing)
    // This allows file switches to work while not interfering with normal typing
    const current = ed.getValue();
    const newContent = code ?? "";
    
    // Only apply if different - this prevents interfering with user's typing
    if (current !== newContent) {
      isProgrammaticChangeRef.current = true;
      const model = ed.getModel();
      if (model) ed.pushUndoStop();
      ed.setValue(newContent);
      if (model) ed.pushUndoStop();
    }
  }, [code]);

  //react to zoom changes
  React.useEffect(() => {
    if (editorRef.current) editorRef.current.updateOptions({ fontSize });
  }, [fontSize]);

  // ⬇️ The fixed-height container (see next section)
  return (
    <div
    ref={hostRef}
    className={`h-full rounded-lg ${isDragOver && !isRunning ? "outline outline-2 outline-dashed outline-emerald-400/70" : ""}`}
    title={isRunning ? "Stop the program to edit or drop snippets" : undefined}
  />
  );
}
