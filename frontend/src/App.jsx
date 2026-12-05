import { useEffect, useState } from "react";
import CodeEditor from "./components/CodeEditor";
import OutputConsole from "./components/OutputConsole";
import "./App.css";

const starterCode = {
  python: 'print("Hello from PolyglotMesh!")',
  javascript: 'console.log("Hello from PolyglotMesh!");',
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from PolyglotMesh!");
    }
}`
};

const templates = {
  python: {
    "Hello World": 'print("Hello, World!")',
    "Variables": `name = "PolyglotMesh"
age = 20
print("Name:", name)
print("Age:", age)`,
    "For Loop": `for i in range(1, 6):
    print(i)`,
    "Function": `def greet(name):
    print("Hello", name)

greet("PolyglotMesh")`,
    "If Else": `number = 10

if number > 0:
    print("Positive number")
else:
    print("Not positive")`
  },

  javascript: {
    "Hello World": 'console.log("Hello, World!");',
    "Variables": `let name = "PolyglotMesh";
let age = 20;
console.log("Name:", name);
console.log("Age:", age);`,
    "For Loop": `for (let i = 1; i <= 5; i++) {
    console.log(i);
}`,
    "Function": `function greet(name) {
    console.log("Hello " + name);
}
greet("PolyglotMesh");`,
    "If Else": `let number = 10;

if (number > 0) {
    console.log("Positive number");
} else {
    console.log("Not positive");
}`
  },

  java: {
    "Hello World": `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    "Variables": `public class Main {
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
    "Function": `public class Main {
    static void greet(String name) {
        System.out.println("Hello " + name);
    }
    public static void main(String[] args) {
        greet("PolyglotMesh");
    }
}`,
    "If Else": `public class Main {
    public static void main(String[] args) {
        int number = 10;
        if (number > 0) {
            System.out.println("Positive number");
        } else {
            System.out.println("Not positive");
        }
    }
}`
  }
};

function App() {
  const [language, setLanguage] = useState("python");
  const [codes, setCodes] = useState(starterCode);
  const [selectedTemplate, setSelectedTemplate] = useState("");

  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("Ready");
  const [executionTime, setExecutionTime] = useState(null);

  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState("on");
  const [minimap, setMinimap] = useState(false);

  const [theme, setTheme] = useState(() =>
    localStorage.getItem("polyglotmesh-theme") || "vs-dark"
  );

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("polyglotmesh-history") || "[]"
      );
    } catch {
      return [];
    }
  });

  const code = codes[language];
  const lineCount = code.split("\n").length;
  const characterCount = code.length;

  const setCode = (newCode) => {
    setCodes((previous) => ({
      ...previous,
      [language]: newCode
    }));
  };

  useEffect(() => {
    localStorage.setItem("polyglotmesh-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(
      "polyglotmesh-history",
      JSON.stringify(history)
    );
  }, [history]);

  const handleTemplateChange = (templateName) => {
    setSelectedTemplate(templateName);

    if (templateName) {
      setCode(templates[language][templateName]);
      setOutput(templateName + " template loaded successfully!");
      setStatus("Template Loaded");
      setExecutionTime(null);
    }
  };

  const handleResetCode = () => {
    setCode(starterCode[language]);
    setSelectedTemplate("");
    setOutput("Default " + language + " code restored.");
    setStatus("Reset");
    setExecutionTime(null);
  };

  const handleRun = () => {
    if (!code.trim()) {
      setOutput("Please write some code before running.");
      setStatus("Error");
      setExecutionTime(null);
      return;
    }

    setOutput(
      "Code validation successful!\n\nLanguage: " +
      language.toUpperCase() +
      "\nYour code is ready for backend execution."
    );
    setStatus("Validated");
    setExecutionTime(null);
  };

  const handleClear = () => {
    setCode("");
    setSelectedTemplate("");
    setOutput("Editor cleared.");
    setStatus("Ready");
    setExecutionTime(null);
  };

  const handleClearOutput = () => {
    setOutput("");
    setStatus("Ready");
    setExecutionTime(null);
  };

  const handleSave = () => {
    localStorage.setItem("polyglotmesh-" + language, code);

    const newEntry = {
      id: Date.now(),
      language,
      code,
      savedAt: new Date().toLocaleString()
    };

    setHistory((previous) => [newEntry, ...previous].slice(0, 5));

    setOutput("Code saved successfully and added to Recent Code History.");
    setStatus("Saved");
  };

  const handleLoad = () => {
    const savedCode = localStorage.getItem("polyglotmesh-" + language);

    if (savedCode !== null) {
      setCode(savedCode);
      setSelectedTemplate("");
      setOutput("Saved " + language + " code loaded successfully.");
      setStatus("Loaded");
    } else {
      setOutput("No saved code found for " + language + ".");
      setStatus("Not Found");
    }
  };

  const restoreHistory = (entry) => {
    setLanguage(entry.language);
    setCodes((previous) => ({
      ...previous,
      [entry.language]: entry.code
    }));
    setSelectedTemplate("");
    setOutput("Previous " + entry.language + " version restored.");
    setStatus("History Restored");
    setExecutionTime(null);
  };

  const deleteHistory = (id) => {
    setHistory((previous) =>
      previous.filter((entry) => entry.id !== id)
    );
    setOutput("History entry deleted.");
    setStatus("Ready");
  };

  // Download the current program as a source-code file
  const handleDownload = () => {
    if (!code.trim()) {
      setOutput("There is no code to download. Please write some code first.");
      setStatus("Error");
      return;
    }

    const extensions = {
      python: "py",
      javascript: "js",
      java: "java"
    };

    const fileName =
      language === "java"
        ? "Main.java"
        : "polyglotmesh_script." + extensions[language];

    const blob = new Blob([code], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    setOutput("Your code has been downloaded as " + fileName);
    setStatus("Downloaded");
  };

  // Copy the current program to the clipboard
  const handleCopy = async () => {
    if (!code.trim()) {
      setOutput("There is no code to copy.");
      setStatus("Error");
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      setOutput("Code copied to clipboard successfully!");
      setStatus("Copied");
    } catch {
      setOutput(
        "Unable to copy automatically. Please select and copy the code manually."
      );
      setStatus("Copy Failed");
    }
  };

  const resetSettings = () => {
    setFontSize(14);
    setWordWrap("on");
    setMinimap(false);
    setTheme("vs-dark");
    setOutput("Editor settings have been reset.");
    setStatus("Ready");
  };

  useEffect(() => {
    const handleKeyboard = (event) => {
      if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        handleRun();
      }

      if (event.ctrlKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSave();
      }

      if (
        event.ctrlKey &&
        event.shiftKey &&
        event.key.toLowerCase() === "l"
      ) {
        event.preventDefault();
        handleLoad();
      }
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">PM</div>
          <div>
            <h1>PolyglotMesh</h1>
            <p>Multi-Language Runtime Sandbox</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          Frontend Ready
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <p className="eyebrow">ONLINE CODE PLAYGROUND</p>
          <h2>Write. Run. Experiment.</h2>
          <p>
            A simple workspace to write and manage code
            in multiple programming languages.
          </p>
        </section>

        <section className="workspace">
          <div className="workspace-heading">
            <div>
              <h2>Code Editor</h2>
              <p>Select a language and start coding.</p>
            </div>
            <span className="editor-label">MONACO EDITOR</span>
          </div>

          <div className="language-tabs">
            {["python", "javascript", "java"].map((item) => (
              <button
                key={item}
                className={
                  language === item
                    ? "language-tab active"
                    : "language-tab"
                }
                onClick={() => {
                  setLanguage(item);
                  setSelectedTemplate("");
                }}
              >
                {item === "javascript"
                  ? "JavaScript"
                  : item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className="settings-bar">
            <div className="setting-group">
              <label htmlFor="theme">Theme</label>
              <select
                id="theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                <option value="vs-dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div className="setting-group">
              <label htmlFor="fontSize">Font Size</label>
              <select
                id="fontSize"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              >
                {[12, 14, 16, 18, 20].map((size) => (
                  <option key={size} value={size}>{size}px</option>
                ))}
              </select>
            </div>

            <div className="setting-group">
              <label htmlFor="wordWrap">Word Wrap</label>
              <select
                id="wordWrap"
                value={wordWrap}
                onChange={(e) => setWordWrap(e.target.value)}
              >
                <option value="on">On</option>
                <option value="off">Off</option>
              </select>
            </div>

            <label className="checkbox-setting">
              <input
                type="checkbox"
                checked={minimap}
                onChange={(e) => setMinimap(e.target.checked)}
              />
              Minimap
            </label>

            <button className="reset-button" onClick={resetSettings}>
              Reset Settings
            </button>
          </div>

          <div className="template-bar">
            <div className="template-info">
              <strong>Code Templates</strong>
              <span>Choose a ready-made example</span>
            </div>

            <select
              className="template-select"
              value={selectedTemplate}
              onChange={(e) => handleTemplateChange(e.target.value)}
            >
              <option value="">Select a template</option>
              {Object.keys(templates[language]).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            <button className="reset-code-button" onClick={handleResetCode}>
              ↺ Reset Code
            </button>
          </div>

          <CodeEditor
            language={language}
            code={code}
            setCode={setCode}
            fontSize={fontSize}
            wordWrap={wordWrap}
            minimap={minimap}
            theme={theme}
          />

          <div className="editor-info">
            <span>Language: {language}</span>
            <span>Lines: {lineCount}</span>
            <span>Characters: {characterCount}</span>
          </div>

          <div className="action-buttons">
            <button className="run-button" onClick={handleRun}>
              ▶ Run Code
            </button>
            <button className="save-button" onClick={handleSave}>
              Save Code
            </button>
            <button className="load-button" onClick={handleLoad}>
              Load Code
            </button>
            <button className="clear-button" onClick={handleClear}>
              Clear Editor
            </button>
          </div>

          <div className="file-actions">
            <button className="download-button" onClick={handleDownload}>
              ↓ Download Code
            </button>
            <button className="copy-button" onClick={handleCopy}>
              Copy Code
            </button>
          </div>
        </section>

        <section className="history-section">
          <div className="history-heading">
            <div>
              <h2>Recent Code History</h2>
              <p>Your last 5 saved programs</p>
            </div>
            <span className="history-count">{history.length} / 5</span>
          </div>

          {history.length === 0 ? (
            <div className="empty-history">
              <p>No saved history yet.</p>
              <span>Click Save Code to add your first entry.</span>
            </div>
          ) : (
            <div className="history-list">
              {history.map((entry) => (
                <div className="history-item" key={entry.id}>
                  <div className="history-details">
                    <strong>
                      {entry.language.charAt(0).toUpperCase() +
                        entry.language.slice(1)} Program
                    </strong>
                    <span>{entry.savedAt}</span>
                  </div>

                  <div className="history-actions">
                    <button
                      className="restore-button"
                      onClick={() => restoreHistory(entry)}
                    >
                      Restore
                    </button>
                    <button
                      className="delete-history-button"
                      onClick={() => deleteHistory(entry.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="output-section">
          <div className="output-heading">
            <div>
              <h2>Output Console</h2>
              <p>Program messages and validation results appear here.</p>
            </div>
            <button
              className="clear-output-button"
              onClick={handleClearOutput}
            >
              Clear Output
            </button>
          </div>

          <OutputConsole
            output={output}
            status={status}
            executionTime={executionTime}
          />
        </section>

        <section className="shortcuts-section">
          <h3>Keyboard Shortcuts</h3>
          <div className="shortcut-list">
            <span><kbd>Ctrl</kbd> + <kbd>Enter</kbd> Run validation</span>
            <span><kbd>Ctrl</kbd> + <kbd>S</kbd> Save code</span>
            <span>
              <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>L</kbd> Load code
            </span>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>PolyglotMesh | Multi-Language Runtime Sandbox</p>
        <span>Frontend Development</span>
      </footer>
    </div>
  );
}

export default App;