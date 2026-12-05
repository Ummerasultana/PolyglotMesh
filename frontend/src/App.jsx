import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:8081";

function App() {
  const [page, setPage] = useState("overview");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("10 + 20");
  const [scriptName, setScriptName] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [duration, setDuration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [scripts, setScripts] = useState([]);
  const [scriptsLoading, setScriptsLoading] = useState(false);

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;
    if (typeof data === "string") return data;
    return data?.message || fallback;
  };

  const fetchScripts = async () => {
    setScriptsLoading(true);
    try {
      const response = await axios.get(`${API}/api/scripts`);
      setScripts(response.data);
    } catch (err) {
      setMessage(getErrorMessage(err, "Could not load scripts."));
    } finally {
      setScriptsLoading(false);
    }
  };

  useEffect(() => {
    fetchScripts();
  }, []);

  const openPage = (nextPage) => {
    setPage(nextPage);
    setMessage("");
  };

const runCode = async () => {

  if (!code.trim()) {
    setOutput("");
    setError("Please enter some code before executing.");
    setDuration(null);
    return;
  }

  setLoading(true);
  setOutput("");
  setError("");
  setDuration(null);
  setMessage("");

  try {
    const response = await axios.post(
      `${API}/api/execute/${language}`,
      code,
      {
        headers: {
          "Content-Type": "text/plain"
        }
      }
    );

    setOutput(response.data.output || "");
    setError(response.data.error || "");
    setDuration(response.data.durationMs);

  } catch (err) {

    setError(
      getErrorMessage(err, "Failed to connect to backend.")
    );

  } finally {
    setLoading(false);
  }
};
  const saveScript = async () => {
    if (!scriptName.trim() || !code.trim()) {
      setMessage("Please enter a script name and code.");
      return;
    }

    try {
      const payload = {
        name: scriptName.trim(),
        language,
        code
      };

      if (editingId) {
        await axios.put(`${API}/api/scripts/${editingId}`, payload);
        setMessage("Script updated successfully!");
      } else {
        await axios.post(`${API}/api/scripts`, payload);
        setMessage("Script saved successfully!");
      }

      setEditingId(null);
      await fetchScripts();
    } catch (err) {
      setMessage(getErrorMessage(err, "Could not save script."));
    }
  };

  const loadScript = (script, editMode = false) => {
    setScriptName(script.name);
    setLanguage(script.language.toLowerCase());
    setCode(script.code);
    setEditingId(editMode ? script.id : null);
    setPage("playground");
    setMessage(
      editMode
        ? `Editing "${script.name}". Make changes and click Update Script.`
        : `"${script.name}" loaded into the editor.`
    );
  };

  const newScript = () => {
    setScriptName("");
    setLanguage("javascript");
    setCode("10 + 20");
    setEditingId(null);
    setMessage("");
    setPage("playground");
  };

  const runSavedScript = async (id) => {
    const selectedScript = scripts.find((script) => script.id === id);

    if (selectedScript) {
      setScriptName(selectedScript.name);
      setLanguage(selectedScript.language.toLowerCase());
      setCode(selectedScript.code);
    }

    setPage("playground");
    setLoading(true);
    setOutput("");
    setError("");
    setDuration(null);

    try {
      const response = await axios.post(
        `${API}/api/scripts/${id}/execute`
      );

      setOutput(response.data.output || "");
      setError(response.data.error || "");
      setDuration(response.data.durationMs);
    } catch (err) {
      setError(getErrorMessage(err, "Could not execute saved script."));
    } finally {
      setLoading(false);
    }
  };

  const deleteScript = async (id) => {
    if (!window.confirm("Are you sure you want to delete this script?")) {
      return;
    }

    try {
      await axios.delete(`${API}/api/scripts/${id}`);
      if (editingId === id) {
        setEditingId(null);
        setScriptName("");
      }
      setMessage("Script deleted successfully.");
      await fetchScripts();
    } catch (err) {
      setMessage(getErrorMessage(err, "Could not delete script."));
    }
  };

  const pageTitles = {
    overview: ["Overview", "Your PolyglotMesh workspace at a glance."],
    playground: ["Code Playground", "Write and execute your code."],
    scripts: ["My Scripts", "Manage your saved Python and JavaScript scripts."],
    sandbox: ["Sandbox Security", "Review the execution protection settings."]
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <div>
            <h1>PolyglotMesh</h1>
            <span>Runtime Sandbox</span>
          </div>
        </div>

        <div className="sidebar-caption">MAIN MENU</div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${page === "overview" ? "active" : ""}`}
            onClick={() => openPage("overview")}
          >
            <span>⌂</span> Overview
          </button>

          <button
            className={`nav-item ${page === "playground" ? "active" : ""}`}
            onClick={() => openPage("playground")}
          >
            <span>⌘</span> Playground
          </button>

          <button
            className={`nav-item ${page === "scripts" ? "active" : ""}`}
            onClick={() => {
              fetchScripts();
              openPage("scripts");
            }}
          >
            <span>▣</span> My Scripts
            <span className="nav-count">{scripts.length}</span>
          </button>

          <button
            className={`nav-item ${page === "sandbox" ? "active" : ""}`}
            onClick={() => openPage("sandbox")}
          >
            <span>🛡</span> Sandbox
          </button>
        </nav>

        <button className="sidebar-new-btn" onClick={newScript}>
          + New Script
        </button>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot" />
            <div>
              <strong>Backend Connected</strong>
              <small>localhost:8081</small>
            </div>
          </div>
          <p className="sidebar-version">PolyglotMesh · v1.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">POLYGLOTMESH WORKSPACE</div>
            <h2>{pageTitles[page][0]}</h2>
            <p>{pageTitles[page][1]}</p>
          </div>
          <div className="sandbox-badge">
            <span>●</span> Sandbox Active
          </div>
        </header>

        {message && (
          <div className="message page-message">
            ✦ {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {page === "overview" && (
          <>
            <section className="welcome-banner">
              <div>
                <span className="welcome-label">YOUR POLYGLOT WORKSPACE</span>
                <h2>One workspace. Multiple languages.</h2>
                <p>Write code, execute safely and organize your scripts.</p>
                <button className="welcome-button" onClick={newScript}>
                  Start Coding →
                </button>
              </div>
              <div className="welcome-art">{"{ }"}</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue">⚡</div>
                <div>
                  <span>Supported Languages</span>
                  <strong>02</strong>
                  <small>Python · JavaScript</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">▣</div>
                <div>
                  <span>Saved Scripts</span>
                  <strong>{scripts.length}</strong>
                  <small>Stored in MySQL</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◉</div>
                <div>
                  <span>Runtime Engine</span>
                  <strong>GraalVM</strong>
                  <small>Polyglot Engine</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">🛡</div>
                <div>
                  <span>Sandbox Security</span>
                  <strong>Protected</strong>
                  <small>Restricted execution</small>
                </div>
              </div>
            </section>

            <section className="quick-section">
              <h3>Quick Actions</h3>
              <div className="quick-grid">
                <button className="quick-card" onClick={newScript}>
                  <span>⌘</span>
                  <strong>New Script</strong>
                  <small>Open the code editor</small>
                </button>

                <button
                  className="quick-card"
                  onClick={() => openPage("scripts")}
                >
                  <span>▣</span>
                  <strong>My Scripts</strong>
                  <small>Browse saved scripts</small>
                </button>

                <button
                  className="quick-card"
                  onClick={() => openPage("sandbox")}
                >
                  <span>🛡</span>
                  <strong>Security</strong>
                  <small>View sandbox settings</small>
                </button>
              </div>
            </section>

            <section className="panel recent-panel">
              <div className="panel-header">
                <div>
                  <h3>Recently Saved Scripts</h3>
                  <span>Your latest saved work</span>
                </div>
                <button
                  className="refresh-btn"
                  onClick={() => {
                    fetchScripts();
                    openPage("scripts");
                  }}
                >
                  View All →
                </button>
              </div>

              {scripts.slice(-3).reverse().map((script) => (
                <div className="script-item" key={script.id}>
                  <div className="script-file-icon">
                    {script.language.toLowerCase() === "python" ? "🐍" : "JS"}
                  </div>
                  <div className="script-details">
                    <strong>{script.name}</strong>
                    <span>{script.language} · Script #{script.id}</span>
                  </div>
                  <button
                    className="refresh-btn"
                    onClick={() => loadScript(script)}
                  >
                    Open
                  </button>
                </div>
              ))}

              {scripts.length === 0 && (
                <div className="scripts-empty">
                  No scripts saved yet. Create your first script!
                </div>
              )}
            </section>
          </>
        )}

        {page === "playground" && (
          <div className="playground-layout">
            {/* LEFT: Code Editor */}
            <section className="editor-panel">
              <div className="panel-header">
                <h3>Code Editor</h3>

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                </select>
              </div>

              <input
                className="script-name-input"
                value={scriptName}
                onChange={(e) => setScriptName(e.target.value)}
                placeholder="Enter script name"
              />

              <textarea
                className="code-editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Write your code here..."
                spellCheck="false"
              />

              <div className="editor-actions">
                <button onClick={saveScript}>
                  {editingId ? "Update Script" : "Save Script"}
                </button>

                <button onClick={runCode} disabled={loading}>
                  {loading ? "Running..." : "▶ Run Code"}
                </button>

                {editingId && (
                  <button onClick={newScript}>Cancel</button>
                )}
              </div>
            </section>

            {/* RIGHT: Execution Output */}
            <section className="execution-panel">
              <div className="panel-header">
                <h3>Execution Result</h3>
                <span>{duration} ms</span>
              </div>

              <div className="execution-console">
                {loading ? (
                  <p>Executing your code...</p>
                ) : error ? (
                  <pre className="error-output">{error}</pre>
                ) : output ? (
                  <pre>{output}</pre>
                ) : (
                  <div className="empty-output">
                    <span>⌘</span>
                    <p>Your output will appear here.</p>
                    <small>Write code and click Run Code.</small>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {page === "scripts" && (
          <section className="panel scripts-panel">
            <div className="panel-header">
              <div>
                <h3>My Saved Scripts</h3>
                <span>{scripts.length} scripts stored in your database</span>
              </div>
              <button
                className="refresh-btn"
                onClick={fetchScripts}
                disabled={scriptsLoading}
              >
                ↻ {scriptsLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {scriptsLoading ? (
              <div className="scripts-empty">Loading scripts...</div>
            ) : scripts.length === 0 ? (
              <div className="scripts-empty">
                <div className="empty-icon">▤</div>
                <strong>No saved scripts yet</strong>
                <p>Create your first script in the Playground.</p>
                <button className="run-btn" onClick={newScript}>
                  + Create Script
                </button>
              </div>
            ) : (
              <div className="scripts-list">
                {scripts.map((script) => (
                  <div className="script-item" key={script.id}>
                    <div className="script-file-icon">
                      {script.language.toLowerCase() === "python" ? "🐍" : "JS"}
                    </div>

                    <div className="script-details">
                      <strong>{script.name}</strong>
                      <span>
                        {script.language} · Script #{script.id}
                      </span>
                    </div>

                    <div className="script-actions">
                      <button onClick={() => loadScript(script)}>
                        Load
                      </button>
                      <button onClick={() => loadScript(script, true)}>
                        Edit
                      </button>
                      <button
                        className="script-run"
                        onClick={() => runSavedScript(script.id)}
                        disabled={loading}
                      >
                        ▶ Run
                      </button>
                      <button
                        className="script-delete"
                        onClick={() => deleteScript(script.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "sandbox" && (
          <section className="panel security-panel">
            <div className="panel-header">
              <div>
                <h3>Sandbox Security Overview</h3>
                <span>Execution protection configuration</span>
              </div>
              <span className="secure-badge">SECURE</span>
            </div>

            <div className="security-list">
              <div><span>✓</span> Host Access <strong>Blocked</strong></div>
              <div><span>✓</span> File System <strong>Blocked</strong></div>
              <div><span>✓</span> Native Access <strong>Blocked</strong></div>
              <div><span>✓</span> Thread Creation <strong>Blocked</strong></div>
              <div><span>✓</span> Resource Limits <strong>Enabled</strong></div>
            </div>

            <div className="security-note">
              🛡 Scripts run inside restricted GraalVM contexts.
            </div>
          </section>
        )}

        <footer>
          <span>◈ PolyglotMesh</span>
          <span>GraalVM Multi-Language Runtime Sandbox</span>
        </footer>
      </main>
    </div>
  );
}

export default App;