function OutputConsole({ output, status, executionTime }) {
  return (
    <div className="console-box">
      <div className="console-heading">
        <span>CONSOLE STATUS</span>
        <span className={`console-status ${
          status === "Validated" ? "status-success" :
          status === "Ready" ? "" : "status-normal"
        }`}>
          ● {status || "Ready"}
        </span>
      </div>

      <pre className="console-output">
        {output || "Welcome to PolyglotMesh!\nYour messages will appear here."}
      </pre>

      {executionTime !== null && executionTime !== undefined && (
        <div className="execution-time">
          Execution Time: {executionTime} ms
        </div>
      )}
    </div>
  );
}

export default OutputConsole;