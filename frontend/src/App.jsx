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

const languages = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java"
};

const templates = {
  python: {
    "Hello World": 'print("Hello, World!")',
    Variables: 'name = "PolyglotMesh"\nage = 20\nprint(name)\nprint(age)',
    "For Loop": "for i in range(1, 6):\n    print(i)",
    Function: 'def greet(name):\n    return "Hello " + name\n\nprint(greet("User"))',
    "If Else": "number = 10\nif number > 0:\n    print('Positive')\nelse:\n    print('Not positive')"
  },
  javascript: {
    "Hello World": 'console.log("Hello, World!");',
    Variables: 'let name = "PolyglotMesh";\nlet age = 20;\nconsole.log(name, age);',
    "For Loop": "for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}",
    Function: 'function greet(name) {\n  return "Hello " + name;\n}\nconsole.log(greet("User"));',
    "If Else": 'let number = 10;\nif (number > 0) {\n  console.log("Positive");\n} else {\n  console.log("Not positive");\n}'
  },
  java: {
    "Hello World": `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    Variables: `public class Main {
    public static void main(String[] args) {
        String name = "PolyglotMesh";
        int age = 20;
        System.out.println(name);
        System.out.println(age);
    }
}`,
    "For Loop": `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            System.out.println(i);
        }
    }
}`,
    Function: `public class Main {
    static void greet() {
        System.out.println("Hello, User!");
    }
    public static void main(String[] args) {
        greet();
    }
}`,
    "If Else": `public class Main {
    public static void main(String[] args) {
        int number = 10;
        if (number > 0) {
            System.out.println("Positive");
        } else {
            System.out.println("Not positive");
        }
    }
}`
  }
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [language, setLanguage] = useState("python");

  const [codes, setCodes] = useState(() => ({
    ...defaultCodes,
    ...readStorage("polyglotCodes", {})
  }));

  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("Ready");
  const [executionTime, setExecutionTime] = useState(null);

  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState("on");
  const [minimap, setMinimap] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("polyglotTheme") || "vs-dark"
  );

  const [history, setHistory] = useState(() =>
    readStorage("polyglotHistory", [])
  );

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
    setCodes((previous) => ({
      ...previous,
      [language]: value
    }));
  };

  const showMessage = (message, newStatus = "Ready") => {
    setOutput(message);
    setStatus(newStatus);
    setExecutionTime(null);
  };

  const runCode = () => {
    if (!code.trim()) {
      showMessage("Please write some code before clicking Run.", "Empty code");
      return;
    }

    showMessage(
      "Code validation successful!\n\nYour code is ready for execution.\nBackend execution is not connected in this frontend build.",
      "Validated"
    );
  };

  const clearCode = () => {
    if (!window.confirm("Clear the code in the current editor?")) return;
    updateCode("");
    showMessage("Current editor cleared successfully.", "Cleared");
  };

  const resetAll = () => {
    if (!window.confirm("Reset all editors, saved code, history and settings?")) return;

    setCodes(defaultCodes);
    setLanguage("python");
    setHistory([]);
    setFontSize(14);
    setWordWrap("on");
    setMinimap(false);
    setTheme("vs-dark");

    localStorage.removeItem("saved_python");
    localStorage.removeItem("saved_javascript");
    localStorage.removeItem("saved_java");
    localStorage.removeItem("polyglotHistory");

    showMessage("Dashboard has been reset to its default settings.", "Reset");
  };

  const saveCode = () => {
    if (!code.trim()) {
      showMessage("Nothing to save. Please write some code first.", "Empty code");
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
    showMessage(`${languages[language]} code saved successfully.`, "Saved");
  };

  const loadCode = () => {
    const saved = localStorage.getItem(`saved_${language}`);

    if (saved === null) {
      showMessage(`No saved ${languages[language]} code found.`, "Not found");
      return;
    }

    updateCode(saved);
    showMessage("Saved code loaded successfully.", "Loaded");
  };

  const copyCode = async () => {
    if (!code.trim()) {
      showMessage("There is no code to copy.", "Empty code");
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      showMessage("Code copied to clipboard successfully.", "Copied");
    } catch {
      showMessage("Clipboard access failed. Please copy the code manually.", "Copy failed");
    }
  };

  const downloadCode = () => {
    if (!code.trim()) {
      showMessage("There is no code to download.", "Empty code");
      return;
    }

    const extension = {
      python: "py",
      javascript: "js",
      java: "java"
    }[language];

    const filename = language === "java"
      ? "Main.java"
      : `polyglotmesh_script.${extension}`;

    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showMessage(`${filename} downloaded successfully.`, "Downloaded");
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
      showMessage("Unsupported file. Choose a .py, .js or .java file.", "Import failed");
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

      showMessage(`${file.name} imported successfully.`, "Imported");
    } catch {
      showMessage("Unable to read the selected file.", "Import failed");
    }

    event.target.value = "";
  };

  const applyTemplate = (templateName) => {
    const selectedTemplate = templates[language][templateName];
    if (!selectedTemplate) return;

    updateCode(selectedTemplate);
    showMessage(`${templateName} template loaded for ${languages[language]}.`, "Template loaded");
  };

  const restoreHistory = (entry) => {
    setLanguage(entry.language);
    setCodes((previous) => ({
      ...previous,
      [entry.language]: entry.code
    }));
    showMessage("Previous code restored successfully.", "Restored");
  };

  const deleteHistory = (id) => {
    setHistory((previous) => previous.filter((item) => item.id !== id));
  };

  const clearOutput = () => {
    showMessage("", "Ready");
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
          <button
            className="theme-button"
            onClick={() => setTheme(theme === "vs-dark" ? "light" : "vs-dark")}
          >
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
            Selected: {languages[language]}
          </span>
        </section>

        <section className="editor-card">
          <div className="language-tabs">
            {Object.entries(languages).map(([key, name]) => (
              <button
                key={key}
                className={language === key ? "active-tab" : ""}
                onClick={() => setLanguage(key)}
              >
                {name}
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

          <div className="template-bar">
            <span>Code Templates:</span>
            {Object.keys(templates[language]).map((name) => (
              <button key={name} onClick={() => applyTemplate(name)}>
                {name}
              </button>
            ))}
          </div>

          <div className="settings-bar">
            <label>
              Font Size
              <select
                value={fontSize}
                onChange={(event) => setFontSize(Number(event.target.value))}
              >
                {[12, 14, 16, 18, 20].map((size) => (
                  <option key={size} value={size}>{size}px</option>
                ))}
              </select>
            </label>

            <label>
              Word Wrap
              <select
                value={wordWrap}
                onChange={(event) => setWordWrap(event.target.value)}
              >
                <option value="on">On</option>
                <option value="off">Off</option>
              </select>
            </label>

            <label className="checkbox-setting">
              <input
                type="checkbox"
                checked={minimap}
                onChange={(event) => setMinimap(event.target.checked)}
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
            <span>{languages[language]}</span>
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
            <p className="empty-history">
              No saved history yet. Save some code to see it here.
            </p>
          ) : (
            history.map((entry) => (
              <div className="history-item" key={entry.id}>
                <div>
                  <strong>{languages[entry.language]}</strong>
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