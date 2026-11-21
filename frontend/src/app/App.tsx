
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

        if (
            saved &&
            typeof saved.html === "string" &&
            typeof saved.css === "string" &&
            typeof saved.js === "string"
        ) {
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
                level: type === "debug" ? "log" : type,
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
    const [layoutMode, setLayoutMode] = useState("split");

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

    const [autoRun, setAutoRun] = useState(true);
    const [consoleExpanded, setConsoleExpanded] = useState(true);

    const [editorTheme, setEditorTheme] = useState("vs-dark");
    const [fontSize, setFontSize] = useState(14);
    const [wordWrap, setWordWrap] = useState("on");
    const [minimap, setMinimap] = useState(false);

    const [editorWidth, setEditorWidth] = useState(50);
    const [isResizing, setIsResizing] = useState(false);

    const [showSettings, setShowSettings] = useState(false);

    const editorRef = useRef(null);
    const iframeRef = useRef(null);
    const workspaceRef = useRef(null);
    const previewFrameRef = useRef(null);

    const currentCode =
        activeTab === "html"
            ? html
            : activeTab === "css"
                ? css
                : js;

    // AUTO SAVE
    useEffect(() => {
        setSaved(false);

        const timer = setTimeout(() => {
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
        }, 500);

        return () => clearTimeout(timer);
    }, [html, css, js]);

    // AUTO RUN
    useEffect(() => {
        if (!autoRun) return;

        const timer = setTimeout(() => {
            setOutput(buildDocument(html, css, js));
        }, 700);

        return () => clearTimeout(timer);
    }, [html, css, js, autoRun]);

    // RECEIVE CONSOLE MESSAGES
    useEffect(() => {
        function handleMessage(event) {
            if (
                !iframeRef.current ||
                event.source !== iframeRef.current.contentWindow
            ) {
                return;
            }

            const data = event.data;

            if (
                !data ||
                typeof data.message !== "string" ||
                !["console", "runtime-error"].includes(data.type)
            ) {
                return;
            }

            setLogs(prev => [
                ...prev.slice(-199),
                {
                    level:
                        data.type === "runtime-error"
                            ? "error"
                            : ["log", "warn", "error", "info"].includes(data.level)
                                ? data.level
                                : "log",
                    message: data.message,
                    time: new Date().toLocaleTimeString()
                }
            ]);
        }

        window.addEventListener("message", handleMessage);

        return () =>
            window.removeEventListener("message", handleMessage);
    }, []);

    // RESIZABLE PANELS
    useEffect(() => {
        if (!isResizing) return;

        function handlePointerMove(event) {
            const workspace = workspaceRef.current;
            if (!workspace) return;

            const rect = workspace.getBoundingClientRect();

            const percentage =
                ((event.clientX - rect.left) / rect.width) * 100;

            setEditorWidth(Math.min(70, Math.max(30, percentage)));
        }

        function handlePointerUp() {
            setIsResizing(false);
        }

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);

        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", handlePointerUp);

            document.body.style.cursor = "";
            document.body.style.userSelect = "";
        };
    }, [isResizing]);

    const handleChange = (value = "") => {
        if (activeTab === "html") setHtml(value);
        else if (activeTab === "css") setCss(value);
        else setJs(value);
    };

    // RUN CODE
    const runCode = () => {
        setLogs([]);
        setOutput(buildDocument(html, css, js));
    };

    // CLEAR ALL
    const clearAll = () => {
        if (!window.confirm("Are you sure you want to clear all code?")) {
            return;
        }

        setHtml("");
        setCss("");
        setJs("");
        setLogs([]);
        setOutput(buildDocument("", "", ""));
    };

    // RESET
    const resetCode = () => {
        if (!window.confirm("Reset all code to default?")) {
            return;
        }

        setHtml(defaultHTML);
        setCss(defaultCSS);
        setJs(defaultJS);
        setOutput(buildDocument(defaultHTML, defaultCSS, defaultJS));
        setLogs([]);
        setActiveTab("html");
    };

    // DOWNLOAD
    const downloadFile = (filename, content, type) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const downloadProject = () => {
        downloadFile("index.html", buildDocument(html, css, js), "text/html");

        downloadFile("style.css", css, "text/css");
        downloadFile("script.js", js, "text/javascript");
    };

    // COPY
    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(currentCode);
            alert("Code copied successfully!");
        } catch {
            alert("Clipboard access failed.");
        }
    };

    // FORMAT CODE
    const formatCode = async () => {
        try {
            const parser =
                activeTab === "html"
                    ? "html"
                    : activeTab === "css"
                        ? "css"
                        : "babel";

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

    // FULLSCREEN
    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await previewFrameRef.current?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
        }
    };

    // KEYBOARD SHORTCUTS
    useEffect(() => {
        function handleShortcut(event) {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                runCode();
            }

            if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "f") {
                event.preventDefault();
                formatCode();
            }
        }

        window.addEventListener("keydown", handleShortcut);

        return () =>
            window.removeEventListener("keydown", handleShortcut);
    });

    const handleEditorMount = editor => {
        editorRef.current = editor;
    };

    const editorOptions = {
        minimap: { enabled: minimap },
        fontSize,
        fontFamily: "Consolas, monospace",
        lineNumbers: "on",
        roundedSelection: true,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        wordWrap,
        padding: { top: 15 },
        suggestOnTriggerCharacters: true
    };

    const filteredLogs = logs.filter(
        log => consoleTab === "all" || log.level === consoleTab
    );

    return (
        <div className="app">

            {/* HEADER */}
            <header className="top-header">
                <div className="brand">
                    <div className="brand-icon">&lt;/&gt;</div>

                    <div>
                        <h1>Code Playground</h1>
                        <p>Write. Run. Experiment.</p>
                    </div>
                </div>

                <div className="header-actions">
                    <span className={`save-status ${saved ? "saved" : ""}`}>
                        ● {saved ? "Saved" : "Saving..."}
                    </span>

                    <button onClick={copyCode}>Copy Code</button>

                    <button onClick={downloadProject}>
                        Download Project
                    </button>
                </div>
            </header>

            {/* WORKSPACE TOOLBAR */}
            <div className="workspace-toolbar">
                <div className="layout-actions">
                    <span className="toolbar-label">LAYOUT</span>

                    <button
                        className={layoutMode === "split" ? "active" : ""}
                        onClick={() => setLayoutMode("split")}
                    >
                        Split View
                    </button>

                    <button
                        className={layoutMode === "editor" ? "active" : ""}
                        onClick={() => setLayoutMode("editor")}
                    >
                        Editor
                    </button>

                    <button
                        className={layoutMode === "preview" ? "active" : ""}
                        onClick={() => setLayoutMode("preview")}
                    >
                        Preview
                    </button>
                </div>

                <div className="toolbar-right">
                    <label className="auto-run">
                        <input
                            type="checkbox"
                            checked={autoRun}
                            onChange={e => setAutoRun(e.target.checked)}
                        />
                        Auto Run
                    </label>

                    <button onClick={() => setShowSettings(!showSettings)}>
                        ⚙ Settings
                    </button>
                </div>
            </div>

            {/* SETTINGS */}
            {showSettings && (
                <div className="settings-panel">
                    <div>
                        <label>Editor Theme</label>
                        <select
                            value={editorTheme}
                            onChange={e => setEditorTheme(e.target.value)}
                        >
                            <option value="vs-dark">Dark</option>
                            <option value="light">Light</option>
                            <option value="hc-black">High Contrast</option>
                        </select>
                    </div>

                    <div>
                        <label>Font Size</label>
                        <select
                            value={fontSize}
                            onChange={e => setFontSize(Number(e.target.value))}
                        >
                            <option value={12}>12px</option>
                            <option value={14}>14px</option>
                            <option value={16}>16px</option>
                            <option value={18}>18px</option>
                            <option value={20}>20px</option>
                        </select>
                    </div>

                    <div>
                        <label>Word Wrap</label>
                        <select
                            value={wordWrap}
                            onChange={e => setWordWrap(e.target.value)}
                        >
                            <option value="on">On</option>
                            <option value="off">Off</option>
                        </select>
                    </div>

                    <label className="setting-check">
                        <input
                            type="checkbox"
                            checked={minimap}
                            onChange={e => setMinimap(e.target.checked)}
                        />
                        Show Minimap
                    </label>
                </div>
            )}

            {/* MAIN WORKSPACE */}
            <main
                ref={workspaceRef}
                className={`workspace layout-${layoutMode} ${isResizing ? "resizing" : ""}`}
                style={
                    layoutMode === "split"
                        ? { "--editor-width": `${editorWidth}%` }
                        : {}
                }
            >

                {/* EDITOR PANEL */}
                {layoutMode !== "preview" && (
                    <section className="editor-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Code Editor</h2>
                                <span>Live Code Workspace</span>
                            </div>

                            <span className="language-badge">
                                {activeTab.toUpperCase()}
                            </span>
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
                                height="100%"
                                language={
                                    activeTab === "js" ? "javascript" : activeTab
                                }
                                theme={editorTheme}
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
                            <button
                                onClick={() =>
                                    downloadFile("index.html", html, "text/html")
                                }
                            >
                                HTML ↓
                            </button>

                            <button
                                onClick={() =>
                                    downloadFile("style.css", css, "text/css")
                                }
                            >
                                CSS ↓
                            </button>

                            <button
                                onClick={() =>
                                    downloadFile("script.js", js, "text/javascript")
                                }
                            >
                                JS ↓
                            </button>
                        </div>
                    </section>
                )}

                {/* RESIZE HANDLE */}
                {layoutMode === "split" && (
                    <div
                        className="resize-handle"
                        onPointerDown={e => {
                            e.preventDefault();
                            setIsResizing(true);
                        }}
                        role="separator"
                        aria-label="Resize editor and preview"
                        aria-orientation="vertical"
                    >
                        <span />
                    </div>
                )}

                {/* PREVIEW PANEL */}
                {layoutMode !== "editor" && (
                    <section className="preview-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Output Preview</h2>
                                <span>Browser Preview</span>
                            </div>

                            <button
                                className="fullscreen-btn"
                                onClick={toggleFullscreen}
                            >
                                ⛶ Fullscreen
                            </button>
                        </div>

                        <div className="preview-toolbar">
                            {["desktop", "tablet", "mobile"].map(mode => (
                                <button
                                    key={mode}
                                    className={previewMode === mode ? "selected" : ""}
                                    onClick={() => setPreviewMode(mode)}
                                >
                                    {mode === "desktop"
                                        ? "🖥 Desktop"
                                        : mode === "tablet"
                                            ? "▣ Tablet"
                                            : "📱 Mobile"}
                                </button>
                            ))}
                        </div>

                        <div className="preview-frame" ref={previewFrameRef}>
                            <iframe
                                ref={iframeRef}
                                key={output}
                                title="Code Output"
                                srcDoc={output}
                                sandbox="allow-scripts allow-modals"
                                style={{
                                    width:
                                        previewMode === "mobile"
                                            ? "375px"
                                            : previewMode === "tablet"
                                                ? "768px"
                                                : "100%"
                                }}
                            />
                        </div>

                        {/* CONSOLE */}
                        <div className={`console-panel ${consoleExpanded ? "" : "collapsed"}`}>

                            <div className="console-heading">
                                <div className="console-title">
                                    <span className="console-dot" />
                                    <h3>Developer Console</h3>
                                    <span className="log-count">{logs.length}</span>
                                </div>

                                <div className="console-actions">
                                    <button onClick={() => setLogs([])}>
                                        Clear
                                    </button>

                                    <button onClick={() => setConsoleExpanded(!consoleExpanded)}>
                                        {consoleExpanded ? "− Collapse" : "+ Expand"}
                                    </button>
                                </div>
                            </div>

                            {consoleExpanded && (
                                <>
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
                                                <div
                                                    className={`console-line ${log.level}`}
                                                    key={index}
                                                >
                                                    <span>{log.time}</span>
                                                    <strong>{log.level.toUpperCase()}</strong>
                                                    <code>{log.message}</code>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </section>
                )}
            </main>

            {/* FOOTER */}
            <footer>
                <span>Code Playground</span>
                <span>Built with React & Monaco Editor</span>
                <span>Ctrl + Enter : Run Code</span>
            </footer>
        </div>
    );
}
