import React, { useState } from 'react';
import Editor from '@monaco-editor/react';

const DEFAULT_CODE = {
    python: `# PolyglotMesh Python Sandbox\nprint("Hello from Python inside GraalVM!")\n\nprice = 100\ndiscount = 0.15\nprint(f"Final Price: {price * (1 - discount)}")`,
    javascript: `// PolyglotMesh JavaScript Sandbox\nconsole.log("Hello from JS inside GraalVM!");\n\nconst validateOrder = (amount) => amount > 0 ? "Valid" : "Invalid";\nconsole.log("Order Status:", validateOrder(250));`,
    java: `// PolyglotMesh Java Reference\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Java Host Runtime Active");\n    }\n}`
};

const LANGUAGES = [
    { id: 'python', label: 'Python' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'java', label: 'Java' }
];

function App() {
    const [activeLang, setActiveLang] = useState('python');
    const [codeByLang, setCodeByLang] = useState(DEFAULT_CODE);
    const [consoleOutput, setConsoleOutput] = useState('Ready. Click "Run Code" to execute inside GraalVM Sandbox.');
    const [isError, setIsError] = useState(false);
    const [execTime, setExecTime] = useState(null);
    const [isRunning, setIsRunning] = useState(false);

    const handleEditorChange = (value) => {
        setCodeByLang((prev) => ({
            ...prev,
            [activeLang]: value || ''
        }));
    };

    const handleRunCode = async () => {
        if (activeLang === 'java') {
            setIsError(true);
            setExecTime(null);
            setConsoleOutput('Notice: Direct Java snippet evaluation is hosted natively; select Python or JavaScript tabs to execute guest scripts in GraalVM.');
            return;
        }

        setIsRunning(true);
        setIsError(false);
        setConsoleOutput('Executing in GraalVM Sandbox...');
        setExecTime(null);

        try {
            const response = await fetch('http://localhost:8080/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    language: activeLang === 'javascript' ? 'js' : activeLang,
                    code: codeByLang[activeLang]
                })
            });

            const data = await response.json();
            setExecTime(data.executionTimeMs);

            if (data.error) {
                setIsError(true);
                setConsoleOutput(data.error);
            } else {
                setIsError(false);
                setConsoleOutput(data.output || '(Program finished with no output)');
            }
        } catch (err) {
            setIsError(true);
            setConsoleOutput(`Connection Error: Could not reach Spring Boot backend at http://localhost:8080.\nEnsure backend server is running.\nDetails: ${err.message}`);
        } finally {
            setIsRunning(false);
        }
    };
    const handleRunAudit = async () => {
        setIsRunning(true);
        setIsError(false);
        setConsoleOutput('Running JVM Shared-Memory HashMap Audit (Java <-> Python)...');
        setExecTime(null);

        try {
            const response = await fetch('http://localhost:8080/api/audit');
            const data = await response.json();
            setExecTime(data.executionTimeMs);
            if (data.error) {
                setIsError(true);
                setConsoleOutput(data.error);
            } else {
                setIsError(false);
                setConsoleOutput(data.output);
            }
        } catch (err) {
            setIsError(true);
            setConsoleOutput(`Audit Connection Error: ${err.message}`);
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1e1e1e', color: '#ffffff', fontFamily: 'Segoe UI, sans-serif' }}>
            {/* Top Header */}
            <header style={{ padding: '12px 20px', backgroundColor: '#252526', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>PolyglotMesh IDE</h2>
                    <span style={{ fontSize: '11px', backgroundColor: '#007acc', padding: '2px 8px', borderRadius: '4px' }}>GraalVM 23.1</span>
                </div>
                <button
                    onClick={handleRunAudit}
                    disabled={isRunning}
                    style={{
                        padding: '6px 14px',
                        backgroundColor: '#0e639c',
                        color: '#ffffff',
                        border: '1px solid #1177bb',
                        borderRadius: '4px',
                        cursor: isRunning ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        fontWeight: 600
                    }}
                >
                    ⚡ Run Memory Audit (Java ↔ Python)
                </button>            </header>

            {/* Language Tabs & Run Button Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#2d2d2d', borderBottom: '1px solid #333', paddingRight: '16px' }}>
                <div style={{ display: 'flex' }}>
                    {LANGUAGES.map((lang) => (
                        <button
                            key={lang.id}
                            onClick={() => setActiveLang(lang.id)}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: activeLang === lang.id ? '#1e1e1e' : 'transparent',
                                color: activeLang === lang.id ? '#ffffff' : '#969696',
                                border: 'none',
                                borderTop: activeLang === lang.id ? '2px solid #007acc' : '2px solid transparent',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: activeLang === lang.id ? 600 : 400
                            }}
                        >
                            {lang.label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    style={{
                        padding: '6px 16px',
                        backgroundColor: isRunning ? '#555' : '#28a745',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isRunning ? 'not-allowed' : 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    {isRunning ? 'Running...' : '▶ Run Code'}
                </button>
            </div>

            {/* Split-Pane Main Workspace */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Top Pane: Monaco Code Editor (65%) */}
                <div style={{ flex: '0 0 65%', overflow: 'hidden', borderBottom: '2px solid #333' }}>
                    <Editor
                        height="100%"
                        language={activeLang}
                        theme="vs-dark"
                        value={codeByLang[activeLang]}
                        onChange={handleEditorChange}
                        options={{
                            fontSize: 14,
                            minimap: { enabled: false },
                            automaticLayout: true,
                            scrollBeyondLastLine: false
                        }}
                    />
                </div>

                {/* Bottom Pane: Console Output Window (35%) */}
                <div style={{ flex: '0 0 35%', backgroundColor: '#181818', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderTop: isError ? '2px solid #f44747' : 'none' }}>
                    <div style={{ padding: '6px 16px', backgroundColor: isError ? '#3a1d1d' : '#252526', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#cccccc' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontWeight: 600, letterSpacing: '0.5px' }}>CONSOLE OUTPUT</span>
                            {isError && (
                                <span style={{ backgroundColor: '#f44747', color: '#fff', padding: '1px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 700 }}>
                  EXCEPTION / BLOCKED
                </span>
                            )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            {execTime !== null && (
                                <span style={{ color: '#4ec9b0' }}>Execution Time: <strong>{execTime} ms</strong></span>
                            )}
                            <button
                                onClick={() => { setConsoleOutput(''); setExecTime(null); setIsError(false); }}
                                style={{ background: 'transparent', border: '1px solid #444', color: '#aaa', padding: '2px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}
                            >
                                Clear
                            </button>
                        </div>
                    </div>

                    <pre
                        style={{
                            flex: 1,
                            margin: 0,
                            padding: '14px 16px',
                            fontFamily: 'Consolas, "Courier New", monospace',
                            fontSize: '13px',
                            color: isError ? '#ff8080' : '#d4d4d4',
                            overflowY: 'auto',
                            whiteSpace: 'pre-wrap'
                        }}
                    >
            {consoleOutput}
          </pre>
                </div>
            </div>
        </div>
    );
}

export default App;