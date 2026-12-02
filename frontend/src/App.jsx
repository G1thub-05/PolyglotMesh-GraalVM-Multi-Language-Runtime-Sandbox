import React, { useState } from "react";
import Editor from "@monaco-editor/react";

const LANGUAGE_TEMPLATES = {
    python: {
        label: "Python (GraalPy)",
        monacoLang: "python",
        apiLang: "python",
        defaultCode: `def calculate_metrics(items):\n    total = sum(items)\n    return f"Processed {len(items)} items | Total: {total}"\n\nprint(calculate_metrics([120, 250, 380, 450]))`,
    },
    javascript: {
        label: "JavaScript (GraalJS)",
        monacoLang: "javascript",
        apiLang: "js",
        defaultCode: `const items = [120, 250, 380, 450];\nconst total = items.reduce((acc, n) => acc + n, 0);\nconsole.log(\`Processed \${items.length} items | Total: \${total}\`);`,
    },
    java: {
        label: "Java (Host JVM)",
        monacoLang: "java",
        apiLang: "java",
        defaultCode: `// PolyglotMesh Java Host Reference\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Java Host Runtime Active");\n    }\n}`,
    },
};

const DEMO_SCENARIOS = [
    {
        id: "py_metrics",
        label: "1. Python: Data Aggregation (Normal)",
        lang: "python",
        code: `def calculate_metrics(items):\n    total = sum(items)\n    return f"Processed {len(items)} items | Total: {total}"\n\nprint(calculate_metrics([120, 250, 380, 450]))`,
    },
    {
        id: "js_validator",
        label: "2. JavaScript: Order Validation (GraalJS)",
        lang: "javascript",
        code: `const orders = [150, 420, 890];\nconst validOrders = orders.filter(amt => amt > 200);\nconsole.log("High-Value Orders:", validOrders.join(", "));`,
    },
    {
        id: "sec_file_block",
        label: "3. Security Test: Unauthorized File Read",
        lang: "python",
        code: `# Attempting to read restricted Windows OS file inside Sandbox\ncontent = open("C:/Windows/win.ini", "r").read()\nprint(content)`,
    },
    {
        id: "sec_infinite_loop",
        label: "4. Watchdog Test: Infinite Loop Protection",
        lang: "python",
        code: `# Watchdog scheduler will terminate this after 10 seconds\nwhile True:\n    pass`,
    },
];

function App() {
    const [activeLang, setActiveLang] = useState("python");
    const [selectedScenario, setSelectedScenario] = useState("py_metrics");
    const [codes, setCodes] = useState({
        python: LANGUAGE_TEMPLATES.python.defaultCode,
        javascript: LANGUAGE_TEMPLATES.javascript.defaultCode,
        java: LANGUAGE_TEMPLATES.java.defaultCode,
    });

    const [output, setOutput] = useState("");
    const [error, setError] = useState("");
    const [polyglotMs, setPolyglotMs] = useState(null);
    const [mockRestMs, setMockRestMs] = useState(null);
    const [isRunning, setIsRunning] = useState(false);

    const handleTabChange = (langKey) => {
        setActiveLang(langKey);
        setOutput("");
        setError("");
    };

    const handleScenarioChange = (e) => {
        const scenarioId = e.target.value;
        setSelectedScenario(scenarioId);
        const found = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
        if (found) {
            setActiveLang(found.lang);
            setCodes((prev) => ({ ...prev, [found.lang]: found.code }));
            setOutput("");
            setError("");
        }
    };

    const simulateMockRestLatency = (actualExecMs) => {
        return actualExecMs + Math.floor(Math.random() * 81) + 180;
    };

    const handleRunCode = async () => {
        if (activeLang === "java") {
            setError("Notice: Java runs natively as the JVM Host. Switch to Python or JavaScript tabs to execute guest scripts, or click 'Run Polyglot Memory Audit'.");
            setOutput("");
            return;
        }

        setIsRunning(true);
        setOutput("");
        setError("");

        try {
            const response = await fetch("http://localhost:8080/api/execute", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    language: LANGUAGE_TEMPLATES[activeLang].apiLang,
                    code: codes[activeLang],
                }),
            });

            const data = await response.json();
            setOutput(data.output || "");
            setError(data.error || "");

            const execTime = data.executionTimeMs ?? 1;
            setPolyglotMs(execTime);
            setMockRestMs(simulateMockRestLatency(execTime));
        } catch (err) {
            setError("Backend connection error: " + err.message);
        } finally {
            setIsRunning(false);
        }
    };

    const handleRunMemoryAudit = async () => {
        setIsRunning(true);
        setOutput("");
        setError("");

        try {
            const response = await fetch("http://localhost:8080/api/audit");

            const data = await response.json();
            setOutput(data.output || "");
            setError(data.error || "");

            const execTime = data.executionTimeMs ?? 1;
            setPolyglotMs(execTime);
            setMockRestMs(simulateMockRestLatency(execTime));
        } catch (err) {
            setError("Memory Audit request failed: " + err.message);
        } finally {
            setIsRunning(false);
        }
    };

    const speedupFactor =
        polyglotMs !== null && mockRestMs !== null && polyglotMs > 0
            ? (mockRestMs / polyglotMs).toFixed(1)
            : polyglotMs === 0 && mockRestMs !== null
                ? "100+"
                : null;

    return (
        <div
            style={{
                minHeight: "100vh",
                backgroundColor: "#0b1120",
                color: "#e2e8f0",
                fontFamily: "system-ui, -apple-system, sans-serif",
                padding: "20px",
            }}
        >
            {/* Header */}
            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "18px",
                    paddingBottom: "12px",
                    borderBottom: "1px solid #1e293b",
                    flexWrap: "wrap",
                    gap: "12px",
                }}
            >
                <div>
                    <h1 style={{ margin: 0, fontSize: "22px", color: "#f8fafc" }}>
                        PolyglotMesh Runtime Sandbox
                    </h1>
                    <span style={{ fontSize: "13px", color: "#94a3b8" }}>
                        GraalVM Shared-Memory Engine • Spring WebFlux • Week 4 Release
                    </span>
                </div>

                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                    <select
                        value={selectedScenario}
                        onChange={handleScenarioChange}
                        disabled={isRunning}
                        style={{
                            padding: "9px 12px",
                            backgroundColor: "#1e293b",
                            color: "#f8fafc",
                            border: "1px solid #334155",
                            borderRadius: "6px",
                            fontSize: "13px",
                            cursor: "pointer",
                        }}
                    >
                        {DEMO_SCENARIOS.map((sc) => (
                            <option key={sc.id} value={sc.id}>
                                {sc.label}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={handleRunMemoryAudit}
                        disabled={isRunning}
                        style={{
                            padding: "10px 16px",
                            backgroundColor: "#2563eb",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            cursor: isRunning ? "not-allowed" : "pointer",
                            fontWeight: 600,
                        }}
                    >
                        ⚡ Run Polyglot Memory Audit
                    </button>

                    <button
                        onClick={handleRunCode}
                        disabled={isRunning}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: isRunning ? "#475569" : "#16a34a",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            cursor: isRunning ? "not-allowed" : "pointer",
                            fontWeight: 600,
                        }}
                    >
                        {isRunning ? "Executing..." : "▶ Run Code"}
                    </button>
                </div>
            </header>

            {/* Real-Time Performance Metric Cards */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "14px",
                    marginBottom: "18px",
                }}
            >
                <div
                    style={{
                        backgroundColor: "#1e293b",
                        padding: "14px 16px",
                        borderRadius: "8px",
                        border: "1px solid #334155",
                    }}
                >
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                        GraalVM Polyglot Execution
                    </div>
                    <div style={{ fontSize: "24px", fontWeight: 700, color: "#4ade80", marginTop: "4px" }}>
                        {polyglotMs !== null ? `${polyglotMs} ms` : "--"}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                        In-process JVM execution (Zero Serialization)
                    </div>
                </div>

                <div
                    style={{
                        backgroundColor: "#1e293b",
                        padding: "14px 16px",
                        borderRadius: "8px",
                        border: "1px solid #334155",
                    }}
                >
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                        Traditional Mock REST Call
                    </div>
                    <div style={{ fontSize: "24px", fontWeight: 700, color: "#38bdf8", marginTop: "4px" }}>
                        {mockRestMs !== null ? `${mockRestMs} ms` : "--"}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                        Simulated HTTP + JSON serialization overhead
                    </div>
                </div>

                <div
                    style={{
                        backgroundColor: "#1e293b",
                        padding: "14px 16px",
                        borderRadius: "8px",
                        border: "1px solid #334155",
                    }}
                >
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                        Latency Speedup Gain
                    </div>
                    <div style={{ fontSize: "24px", fontWeight: 700, color: "#facc15", marginTop: "4px" }}>
                        {speedupFactor !== null ? `${speedupFactor}x Faster` : "--"}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                        Polyglot Engine vs. Mock REST baseline
                    </div>
                </div>
            </div>

            {/* Language Tabs */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                {Object.entries(LANGUAGE_TEMPLATES).map(([key, meta]) => {
                    const isActive = activeLang === key;
                    return (
                        <button
                            key={key}
                            onClick={() => handleTabChange(key)}
                            style={{
                                padding: "8px 14px",
                                borderRadius: "6px",
                                border: isActive ? "1px solid #38bdf8" : "1px solid #334155",
                                backgroundColor: isActive ? "#1e293b" : "#0f172a",
                                color: isActive ? "#f8fafc" : "#94a3b8",
                                cursor: "pointer",
                                fontWeight: isActive ? 600 : 400,
                            }}
                        >
                            {meta.label}
                        </button>
                    );
                })}
            </div>

            {/* Split-Pane Editor & Console */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1.3fr 1fr",
                    gap: "14px",
                }}
            >
                <div
                    style={{
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        overflow: "hidden",
                    }}
                >
                    <Editor
                        height="400px"
                        theme="vs-dark"
                        language={LANGUAGE_TEMPLATES[activeLang].monacoLang}
                        value={codes[activeLang]}
                        onChange={(val) =>
                            setCodes((prev) => ({ ...prev, [activeLang]: val ?? "" }))
                        }
                        options={{
                            minimap: { enabled: false },
                            fontSize: 14,
                            automaticLayout: true,
                        }}
                    />
                </div>

                <div
                    style={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        padding: "14px",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            borderBottom: "1px solid #1e293b",
                            paddingBottom: "8px",
                            marginBottom: "10px",
                            fontSize: "13px",
                            color: "#94a3b8",
                        }}
                    >
                        <span>Console Output</span>
                        {polyglotMs !== null && <span>Runtime: {polyglotMs} ms</span>}
                    </div>

                    {error && (
                        <pre
                            style={{
                                color: "#f87171",
                                whiteSpace: "pre-wrap",
                                margin: "0 0 10px 0",
                                fontSize: "13px",
                            }}
                        >
                            {error}
                        </pre>
                    )}

                    <pre
                        style={{
                            color: "#4ade80",
                            whiteSpace: "pre-wrap",
                            margin: 0,
                            fontSize: "13px",
                            flex: 1,
                        }}
                    >
                        {output ||
                            (!error
                                ? "Select a demo scenario or click 'Run Code' to inspect output..."
                                : "")}
                    </pre>
                </div>
            </div>
        </div>
    );
}

export default App;