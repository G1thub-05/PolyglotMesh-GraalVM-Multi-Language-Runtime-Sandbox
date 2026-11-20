
import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import * as prettier from "prettier/standalone";
import htmlPlugin from "prettier/plugins/html";
import cssPlugin from "prettier/plugins/postcss";
import babelPlugin from "prettier/plugins/babel";
import "./App.css";

const defaultHTML = `<h1>Welcome to Code Playground!</h1>
<p>Write HTML, CSS and JavaScript here.</p>
<button onclick="showMessage()">Click Me</button>`;

const defaultCSS = `body {
    font-family: Arial, sans-serif;
    text-align: center;
    padding: 30px;
    background: #f1f5f9;
}

h1 {
    color: #0284c7;
}

button {
    padding: 12px 24px;
    background: #0284c7;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}`;

const defaultJS = `function showMessage() {
    alert("Hello! JavaScript is working.");
}

console.log("Playground is ready!");`;

const storageKey = "online-code-playground";

function getInitialCode() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved && typeof saved.html === "string" &&
            typeof saved.css === "string" &&
            typeof saved.js === "string") {
            return saved;
        }
    } catch (error) {
        console.error("Unable to load saved code:", error);
    }

    return {
        html: defaultHTML,
        css: defaultCSS,
        js: defaultJS
    };
}

function buildDocument(html, css, js) {
    const bridge = `
<script>
(function () {
    function stringify(value) {
        if (typeof value === "string") return value;
        if (value instanceof Error) return value.stack || value.message;
        try {
            return JSON.stringify(value);
        } catch {
            return String(value);
        }
    }

    ["log", "warn", "error", "info", "debug"].forEach(function(type) {
        const original = console[type];

        console[type] = function(...args) {
            parent.postMessage({
                type: "console",
                level: type,
                message: args.map(stringify).join(" ")
            }, "*");

            original.apply(console, args);
        };
    });

    window.addEventListener("error", function(event) {
        parent.postMessage({
            type: "runtime-error",
            message: event.message || "Unknown runtime error"
        }, "*");
    });

    window.addEventListener("unhandledrejection", function(event) {
        parent.postMessage({
            type: "runtime-error",
            message: "Unhandled Promise Rejection: " + stringify(event.reason)
        }, "*");
    });
})();
<\/script>`;

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${css}</style>
${bridge}
</head>
<body>
${html}
<script>
${js}
<\/script>
</body>
</html>`;
}

export default function App() {
    const initialCode = useRef(null);

    if (initialCode.current === null) {
        initialCode.current = getInitialCode();
    }

    const [html, setHtml] = useState(initialCode.current.html);
    const [css, setCss] = useState(initialCode.current.css);
    const [js, setJs] = useState(initialCode.current.js);

    const [activeTab, setActiveTab] = useState("html");
    const [previewMode, setPreviewMode] = useState("desktop");
    const [output, setOutput] = useState(() =>
        buildDocument(
            initialCode.current.html,
            initialCode.current.css,
            initialCode.current.js
        )
    );

    const [logs, setLogs] = useState([]);
    const [consoleTab, setConsoleTab] = useState("all");
    const [saved, setSaved] = useState(true);

    const editorRef = useRef(null);
    const iframeRef = useRef(null);

    // Auto Save
    useEffect(() => {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify({ html, css, js })
            );
            setSaved(true);
        } catch (error) {
            setSaved(false);
            console.error("Auto save failed:", error);
        }
    }, [html, css, js]);

    // Receive console messages from preview iframe
    useEffect(() => {
        function handleMessage(event) {
            if (
                !iframeRef.current ||
                event.source !== iframeRef.current.contentWindow
            ) return;

            const data = event.data;

            if (data?.type === "console" ||
                data?.type === "runtime-error") {
                setLogs(prev => [
                    ...prev.slice(-199),
                    {
                        level: data.type === "runtime-error"
                            ? "error"
                            : data.level,
                        message: data.message,
                        time: new Date().toLocaleTimeString()
                    }
                ]);
            }
        }

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, []);

    const currentCode =
        activeTab === "html" ? html :
        activeTab === "css" ? css : js;

    const handleChange = (value = "") => {
        if (activeTab === "html") setHtml(value);
        else if (activeTab === "css") setCss(value);
        else setJs(value);

        setSaved(false);
    };

    // Run Code
    const runCode = () => {
        setLogs([]);
        setOutput(buildDocument(html, css, js));
    };

    // Clear All
    const clearAll = () => {
        if (!window.confirm("Are you sure you want to clear all code?")) {
            return;
        }

        setHtml("");
        setCss("");
        setJs("");
        setOutput(buildDocument("", "", ""));
        setLogs([]);
    };

    // Reset to Default
    const resetCode = () => {
        setHtml(defaultHTML);
        setCss(defaultCSS);
        setJs(defaultJS);
        setOutput(buildDocument(defaultHTML, defaultCSS, defaultJS));
        setLogs([]);
        setActiveTab("html");
    };

    // Download files
    const downloadFile = (filename, content, type) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        link.click();

        URL.revokeObjectURL(url);
    };

    // Copy current code
    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(currentCode);
            alert("Code copied successfully!");
        } catch {
            alert("Clipboard access failed.");
        }
    };

    // Format Code using Prettier
    const formatCode = async () => {
        try {
            const parser =
                activeTab === "html" ? "html" :
                activeTab === "css" ? "css" : "babel";

            const formatted = await prettier.format(currentCode, {
                parser,
                plugins: [htmlPlugin, cssPlugin, babelPlugin],
                semi: true,
                singleQuote: false,
                tabWidth: 4
            });

            handleChange(formatted);
        } catch (error) {
            alert("Formatting error: " + error.message);
        }
    };

    // Monaco Editor
    const handleEditorMount = (editor) => {
        editorRef.current = editor;
    };

    const editorOptions = {
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: "Consolas, monospace",
        lineNumbers: "on",
        roundedSelection: true,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        wordWrap: "on",
        padding: { top: 15 },
        suggestOnTriggerCharacters: true
    };

    const filteredLogs = logs.filter(log =>
        consoleTab === "all" || log.level === consoleTab
    );

    return (
        <div className="app">

            {/* TOP HEADER */}
            <header className="top-header">
                <div>
                    <h1>Code Playground</h1>
                    <p>Write. Run. Experiment.</p>
                </div>

                <div className="header-actions">
                    <span className="save-status">
                        {saved ? "● Saved" : "● Saving..."}
                    </span>

                    <button onClick={copyCode}>Copy Code</button>

                    <button onClick={() =>
                        downloadFile("index.html", buildDocument(html, css, js), "text/html")
                    }>
                        Download HTML
                    </button>
                </div>
            </header>

            {/* WORKSPACE */}
            <main className="workspace">

                {/* EDITOR PANEL */}
                <section className="editor-panel">

                    <div className="panel-heading">
                        <h2>Code Editor</h2>
                        <span>Live Code Workspace</span>
                    </div>

                    <div className="editor-toolbar">

                        <div className="editor-tabs">
                            {["html", "css", "js"].map(tab => (
                                <button
                                    key={tab}
                                    className={`${tab}-tab ${activeTab === tab ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab === "js" ? "JavaScript" : tab.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        <button className="tool-btn" onClick={formatCode}>
                            ✨ Format
                        </button>
                    </div>

                    <div className="monaco-container">
                        <Editor
                            height="520px"
                            language={
                                activeTab === "js" ? "javascript" : activeTab
                            }
                            theme="vs-dark"
                            value={currentCode}
                            onChange={handleChange}
                            onMount={handleEditorMount}
                            options={editorOptions}
                        />
                    </div>

                    <div className="button-group">
                        <button className="run-btn" onClick={runCode}>
                            ▶ Run Code
                        </button>

                        <button className="clear-btn" onClick={clearAll}>
                            Clear All
                        </button>

                        <button className="reset-btn" onClick={resetCode}>
                            ↻ Reset
                        </button>
                    </div>

                    <div className="download-actions">
                        <button onClick={() =>
                            downloadFile("index.html", html, "text/html")
                        }>HTML ↓</button>

                        <button onClick={() =>
                            downloadFile("style.css", css, "text/css")
                        }>CSS ↓</button>

                        <button onClick={() =>
                            downloadFile("script.js", js, "text/javascript")
                        }>JS ↓</button>
                    </div>

                </section>

                {/* PREVIEW PANEL */}
                <section className="preview-panel">

                    <div className="panel-heading">
                        <h2>Output Preview</h2>
                        <span>Browser Preview</span>
                    </div>

                    <div className="preview-toolbar">
                        {["desktop", "tablet", "mobile"].map(mode => (
                            <button
                                key={mode}
                                className={previewMode === mode ? "selected" : ""}
                                onClick={() => setPreviewMode(mode)}
                            >
                                {mode === "desktop" ? "🖥 Desktop" :
                                 mode === "tablet" ? "▣ Tablet" : "📱 Mobile"}
                            </button>
                        ))}
                    </div>

                    <div className="preview-frame">
                        <iframe
                            ref={iframeRef}
                            key={output}
                            title="Code Output"
                            srcDoc={output}
                            sandbox="allow-scripts allow-modals"
                            style={{
                                width:
                                    previewMode === "mobile" ? "375px" :
                                    previewMode === "tablet" ? "768px" : "100%"
                            }}
                        />
                    </div>

                    {/* CONSOLE */}
                    <div className="console-panel">

                        <div className="console-heading">
                            <h3>Developer Console</h3>

                            <button onClick={() => setLogs([])}>
                                Clear Console
                            </button>
                        </div>

                        <div className="console-tabs">
                            {["all", "log", "info", "warn", "error"].map(tab => (
                                <button
                                    key={tab}
                                    className={consoleTab === tab ? "selected" : ""}
                                    onClick={() => setConsoleTab(tab)}
                                >
                                    {tab.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        <div className="console-output">
                            {filteredLogs.length === 0 ? (
                                <p className="empty-console">
                                    Console output will appear here...
                                </p>
                            ) : (
                                filteredLogs.map((log, index) => (
                                    <div className={`console-line ${log.level}`} key={index}>
                                        <span>{log.time}</span>
                                        <strong>{log.level.toUpperCase()}</strong>
                                        <code>{log.message}</code>
                                    </div>
                                ))
                            )}
                        </div>

                    </div>

                </section>

            </main>

            <footer>
                Online Code Playground · Built with React
            </footer>

        </div>
    );
}
