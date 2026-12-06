 import { useEffect, useState } from "react";
import CodeEditor from "./components/CodeEditor";
import OutputConsole from "./components/OutputConsole";
import "./App.css";

const defaultCodes = {
  python: 'print("Hello, PolyglotMesh!")',
  javascript: 'console.log("Hello, PolyglotMesh!");',
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, PolyglotMesh!");
    }
}`
};

const languageNames = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java"
};

const extensions = {
  python: "py",
  javascript: "js",
  java: "java"
};

function App() {
  const [language, setLanguage] = useState("python");
  const [codes, setCodes] = useState(() => {
    try {
      return {
        ...defaultCodes,
        ...JSON.parse(localStorage.getItem("polyglotCodes") || "{}")
      };
    } catch {
      return defaultCodes;
    }
  });

  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("Ready");
  const [executionTime, setExecutionTime] = useState(null);
  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState("on");
  const [minimap, setMinimap] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("polyglotTheme") || "vs-dark"
  );
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("polyglotHistory") || "[]");
    } catch {
      return [];
    }
  });

  const code = codes[language];

  useEffect(() => {
    localStorage.setItem("polyglotCodes", JSON.stringify(codes));
  }, [codes]);

  useEffect(() => {
    localStorage.setItem("polyglotTheme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("polyglotHistory", JSON.stringify(history));
  }, [history]);

  const updateCode = (value) => {
    setCodes((previous) => ({ ...previous, [language]: value }));
  };

  const runCode = () => {
    if (!code.trim()) {
      setOutput("Please write some code before clicking Run.");
      setStatus("Empty code");
      setExecutionTime(null);
      return;
    }

    setOutput(
      "Code validation successful!\n\nBackend execution is not connected yet.\nYour code is ready for backend integration."
    );
    setStatus("Validated");
    setExecutionTime(null);
  };

  const clearCode = () => {
    if (!window.confirm("Are you sure you want to clear the current code?")) {
      return;
    }
    updateCode("");
    setOutput("Editor cleared successfully.");
    setStatus("Cleared");
    setExecutionTime(null);
  };

  const resetAll = () => {
    if (!window.confirm("Reset all languages, history and editor settings?")) {
      return;
    }

    setCodes(defaultCodes);
    setLanguage("python");
    setOutput("Dashboard has been reset to default.");
    setStatus("Ready");
    setExecutionTime(null);
    setHistory([]);
    setFontSize(14);
    setWordWrap("on");
    setMinimap(false);
    setTheme("vs-dark");
  };

  const saveCode = () => {
    if (!code.trim()) {
      setOutput("Nothing to save. Please write some code first.");
      return;
    }

    localStorage.setItem(`saved_${language}`, code);

    const entry = {
      id: Date.now(),
      language,
      code,
      date: new Date().toLocaleString()
    };

    setHistory((previous) => [entry, ...previous].slice(0, 5));
    setOutput(`${languageNames[language]} code saved successfully.`);
    setStatus("Saved");
  };

  const loadCode = () => {
    const saved = localStorage.getItem(`saved_${language}`);

    if (saved === null) {
      setOutput(`No saved ${languageNames[language]} code found.`);
      return;
    }

    updateCode(saved);
    setOutput("Saved code loaded successfully.");
    setStatus("Loaded");
  };

  const copyCode = async () => {
    if (!code.trim()) {
      setOutput("There is no code to copy.");
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      setOutput("Code copied to clipboard successfully.");
      setStatus("Copied");
    } catch {
      setOutput("Clipboard access failed. Please copy the code manually.");
      setStatus("Copy failed");
    }
  };

  const downloadCode = () => {
    if (!code.trim()) {
      setOutput("There is no code to download.");
      return;
    }

    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = language === "java" ? "Main.java" : `polyglotmesh.${extensions[language]}`;
    link.click();

    URL.revokeObjectURL(url);
    setOutput("Code file downloaded successfully.");
    setStatus("Downloaded");
  };

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();
    const languageMap = {
      py: "python",
      js: "javascript",
      java: "java"
    };

    const detectedLanguage = languageMap[extension];

    if (!detectedLanguage) {
      setOutput("Unsupported file. Please select a .py, .js or .java file.");
      event.target.value = "";
      return;
    }

    try {
      const content = await file.text();
      setLanguage(detectedLanguage);
      setCodes((previous) => ({
        ...previous,
        [detectedLanguage]: content
      }));
      setOutput(`${file.name} imported successfully.`);
      setStatus("Imported");
    } catch {
      setOutput("Unable to read the selected file.");
      setStatus("Import failed");
    }

    event.target.value = "";
  };

  const restoreHistory = (entry) => {
    setLanguage(entry.language);
    setCodes((previous) => ({
      ...previous,
      [entry.language]: entry.code
    }));
    setOutput("Previous code restored successfully.");
    setStatus("Restored");
  };

  const deleteHistory = (id) => {
    setHistory((previous) => previous.filter((item) => item.id !== id));
  };

  const clearOutput = () => {
    setOutput("");
    setStatus("Ready");
    setExecutionTime(null);
  };

  useEffect(() => {
    const handleShortcuts = (event) => {
      if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        runCode();
      }

      if (event.ctrlKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveCode();
      }

      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        loadCode();
      }
    };

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  });

  return (
    <div className={`app ${theme === "light" ? "light-theme" : ""}`}>
      <header className="top-header">
        <div>
          <h1>PolyglotMesh</h1>
          <p>Multi-Language Runtime Sandbox</p>
        </div>
        <div className="header-right">
          <span className="system-status">● Frontend Ready</span>
          <button className="theme-button" onClick={() =>
            setTheme(theme === "vs-dark" ? "light" : "vs-dark")
          }>
            {theme === "vs-dark" ? "☀ Light Mode" : "☾ Dark Mode"}
          </button>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-section">
          <div>
            <h2>Online Code Editor</h2>
            <p>Write, manage and organize code in multiple programming languages.</p>
          </div>
          <span className="language-indicator">
            Selected: {languageNames[language]}
          </span>
        </section>

        <section className="editor-card">
          <div className="language-tabs">
            {Object.keys(languageNames).map((key) => (
              <button
                key={key}
                className={language === key ? "active-tab" : ""}
                onClick={() => setLanguage(key)}
              >
                {languageNames[key]}
              </button>
            ))}
          </div>

          <div className="toolbar">
            <div className="toolbar-left">
              <button className="run-button" onClick={runCode}>▶ Run</button>
              <button onClick={clearCode}>Clear</button>
              <button onClick={saveCode}>Save</button>
              <button onClick={loadCode}>Load</button>
            </div>
            <div className="toolbar-right">
              <label className="import-button">
                Import File
                <input
                  type="file"
                  accept=".py,.js,.java"
                  onChange={importFile}
                />
              </label>
              <button onClick={copyCode}>Copy</button>
              <button onClick={downloadCode}>Download</button>
            </div>
          </div>

          <div className="settings-bar">
            <label>
              Font size
              <select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}>
                {[12, 14, 16, 18, 20].map((size) => (
                  <option key={size} value={size}>{size}px</option>
                ))}
              </select>
            </label>

            <label>
              Word Wrap
              <select value={wordWrap} onChange={(e) => setWordWrap(e.target.value)}>
                <option value="on">On</option>
                <option value="off">Off</option>
              </select>
            </label>

            <label className="checkbox-setting">
              <input
                type="checkbox"
                checked={minimap}
                onChange={(e) => setMinimap(e.target.checked)}
              />
              Minimap
            </label>

            <button className="reset-button" onClick={resetAll}>Reset All</button>
          </div>

          <CodeEditor
            language={language}
            code={code}
            setCode={updateCode}
            fontSize={fontSize}
            wordWrap={wordWrap}
            minimap={minimap}
            theme={theme}
          />

          <div className="editor-footer">
            <span>Lines: {code.split("\n").length}</span>
            <span>Characters: {code.length}</span>
            <span>{languageNames[language]}</span>
          </div>
        </section>

        <section className="console-card">
          <div className="section-heading">
            <div>
              <h3>Output Console</h3>
              <p>Validation messages and program status</p>
            </div>
            <button onClick={clearOutput}>Clear Output</button>
          </div>

          <OutputConsole
            output={output}
            status={status}
            executionTime={executionTime}
          />
        </section>

        <section className="history-card">
          <div className="section-heading">
            <div>
              <h3>Recent Code History</h3>
              <p>Your five most recent saved code versions</p>
            </div>
            <span>{history.length}/5 saved</span>
          </div>

          {history.length === 0 ? (
            <p className="empty-history">No saved history yet. Save some code to see it here.</p>
          ) : (
            history.map((entry) => (
              <div className="history-item" key={entry.id}>
                <div>
                  <strong>{languageNames[entry.language]}</strong>
                  <small>{entry.date}</small>
                </div>
                <div className="history-actions">
                  <button onClick={() => restoreHistory(entry)}>Restore</button>
                  <button onClick={() => deleteHistory(entry.id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="shortcuts-card">
          <h3>Keyboard Shortcuts</h3>
          <p><kbd>Ctrl</kbd> + <kbd>Enter</kbd> — Validate Code</p>
          <p><kbd>Ctrl</kbd> + <kbd>S</kbd> — Save Code</p>
          <p><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>L</kbd> — Load Code</p>
        </section>
      </main>

      <footer className="app-footer">
        PolyglotMesh · Multi-Language Runtime Sandbox · Frontend Dashboard
      </footer>
    </div>
  );
}

export default App;