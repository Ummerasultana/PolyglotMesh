import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("10 + 20");
  const [scriptName, setScriptName] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [duration, setDuration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const runCode = async () => {
    setLoading(true);
    setOutput("");
    setError("");
    setDuration(null);
    setMessage("");

    try {
      const response = await axios.post(
        `http://localhost:8081/api/execute/${language}`,
        code,
        {
          headers: {
            "Content-Type": "text/plain",
          },
        }
      );

      setOutput(response.data.output || "");
      setError(response.data.error || "");
      setDuration(response.data.durationMs);
    } catch (err) {
      setError(
        err.response?.data || "Failed to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const saveScript = async () => {
    if (!scriptName.trim()) {
      setMessage("Please enter a script name.");
      return;
    }

    try {
      await axios.post("http://localhost:8081/api/scripts", {
        name: scriptName,
        language: language,
        code: code,
      });

      setMessage("Script saved successfully.");
    } catch (err) {
      setMessage(
        err.response?.data || "Failed to save script."
      );
    }
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">◈</div>

          <div>
            <h1>PolyglotMesh</h1>
            <span>Runtime Sandbox</span>
          </div>
        </div>

        <nav className="sidebar-nav">

          <div className="nav-item active">
            <span>⌘</span>
            Playground
          </div>

          <div className="nav-item">
            <span>▣</span>
            Scripts
          </div>

          <div className="nav-item">
            <span>◉</span>
            Execution
          </div>

          <div className="nav-item">
            <span>🛡</span>
            Sandbox
          </div>

        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>

            <div>
              <strong>Backend Online</strong>
              <small>localhost:8081</small>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Top bar */}
        <header className="topbar">

          <div>
            <h2>Developer Playground</h2>
            <p>
              Write, execute and manage multi-language scripts
            </p>
          </div>

          <div className="sandbox-badge">
            <span>●</span>
            Sandbox Active
          </div>

        </header>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon">⚡</div>

            <div>
              <span>Languages</span>
              <strong>2</strong>
              <small>Python · JavaScript</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">▣</div>

            <div>
              <span>Saved Scripts</span>
              <strong>—</strong>
              <small>Database connected</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">◉</div>

            <div>
              <span>Runtime</span>
              <strong>GraalVM</strong>
              <small>Polyglot Engine</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🛡</div>

            <div>
              <span>Security</span>
              <strong>Protected</strong>
              <small>Restricted execution</small>
            </div>
          </div>

        </section>

        {/* Workspace */}
        <section className="workspace-grid">

          {/* Editor */}
          <div className="panel editor-panel">

            <div className="panel-header">

              <div>
                <h3>Code Editor</h3>
                <span>Write your script below</span>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="javascript">
                  JavaScript
                </option>

                <option value="python">
                  Python
                </option>
              </select>

            </div>

            <div className="editor-wrapper">

              <div className="editor-label">
                <span>main.{language === "python" ? "py" : "js"}</span>
                <span>Sandbox</span>
              </div>

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck="false"
              />

            </div>

            <div className="editor-actions">

              <input
                type="text"
                placeholder="Script name"
                value={scriptName}
                onChange={(e) =>
                  setScriptName(e.target.value)
                }
              />

              <button
                className="secondary-btn"
                onClick={saveScript}
              >
                💾 Save Script
              </button>

              <button
                className="run-btn"
                onClick={runCode}
                disabled={loading}
              >
                {loading ? "Running..." : "▶ Run Code"}
              </button>

            </div>

            {message && (
              <div className="message">
                {message}
              </div>
            )}

          </div>

          {/* Security panel */}
          <div className="panel security-panel">

            <div className="panel-header">
              <div>
                <h3>Sandbox</h3>
                <span>Execution security</span>
              </div>

              <span className="secure-badge">
                SECURE
              </span>
            </div>

            <div className="security-list">

              <div>
                <span>✓</span>
                Host Access
                <strong>Blocked</strong>
              </div>

              <div>
                <span>✓</span>
                File System
                <strong>Blocked</strong>
              </div>

              <div>
                <span>✓</span>
                Native Access
                <strong>Blocked</strong>
              </div>

              <div>
                <span>✓</span>
                Thread Creation
                <strong>Blocked</strong>
              </div>

              <div>
                <span>✓</span>
                Resource Limits
                <strong>Enabled</strong>
              </div>

            </div>

          </div>

        </section>

        {/* Output */}
        <section className="panel output-panel">

          <div className="panel-header">

            <div>
              <h3>Execution Output</h3>
              <span>Result from the latest execution</span>
            </div>

            {duration !== null && (
              <div className="execution-time">
                ⏱ {duration} ms
              </div>
            )}

          </div>

          <div className="output-console">

            {output && (
              <pre className="success-output">
                {output}
              </pre>
            )}

            {error && (
              <pre className="error-output">
                {error}
              </pre>
            )}

            {!output && !error && (
              <div className="empty-output">
                <span>▶</span>
                <p>
                  Run your code to see the execution result here.
                </p>
              </div>
            )}

          </div>

        </section>

        {/* Footer */}
        <footer>
          PolyglotMesh • GraalVM Multi-Language Runtime Sandbox
        </footer>

      </main>

    </div>
  );
}

export default App;