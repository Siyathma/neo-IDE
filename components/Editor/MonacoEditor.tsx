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
        theme: "vs-dark",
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
  return <div ref={hostRef} className="h-full rounded-lg" />;
}
