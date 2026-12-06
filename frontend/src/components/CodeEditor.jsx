import Editor from "@monaco-editor/react";

function CodeEditor({
  language,
  code,
  setCode,
  fontSize = 14,
  wordWrap = "on",
  minimap = false,
  theme = "vs-dark"
}) {
  return (
    <div className="editor-box">
      <Editor
        height="400px"
        language={language}
        theme={theme}
        value={code}
        onChange={(value) => setCode(value || "")}
        options={{
          minimap: { enabled: minimap },
          fontSize,
          automaticLayout: true,
          wordWrap,
          scrollBeyondLastLine: false,
          tabSize: 4,
          formatOnPaste: true,
          formatOnType: true,
          padding: { top: 15 }
        }}
      />
    </div>
  );
}

export default CodeEditor;