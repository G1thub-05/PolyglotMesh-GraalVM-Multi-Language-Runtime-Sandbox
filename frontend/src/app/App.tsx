import { useState } from "react";
import "./App.css";

export default function App() {
	const [activeTab, setActiveTab] = useState("html");

	const [html, setHtml] = useState(`<h1>Welcome!</h1>
<p>Hello World</p>
<button onclick="showMessage()">Click Me</button>`);

	const [css, setCss] = useState(`body {
    font-family: Arial, sans-serif;
    text-align: center;
    padding: 30px;
    background: #f1f5f9;
}

h1 {
    color: #0284c7;
}

button {
    padding: 10px 20px;
    background: #0284c7;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}`);

	const [js, setJs] = useState(`function showMessage() {
    alert("Hello! JavaScript is working.");
}`);

	const [output, setOutput] = useState("");

	const runCode = () => {
		const result = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>${css}</style>
            </head>
            <body>
                ${html}
                <script>${js}<\/script>
            </body>
            </html>
        `;

		setOutput(result);
	};

	const clearAll = () => {
		setHtml("");
		setCss("");
		setJs("");
		setOutput("");
	};

	return (
		<div className="app">
			<h1>Online Code Editor</h1>

			<div className="editor-header">
				<h2>Code Editor</h2>
			</div>

			<div className="editor-tabs">
				<button
					className={activeTab === "html" ? "active html-tab" : ""}
					onClick={() => setActiveTab("html")}
				>
					HTML
				</button>

				<button
					className={activeTab === "css" ? "active css-tab" : ""}
					onClick={() => setActiveTab("css")}
				>
					CSS
				</button>

				<button
					className={activeTab === "js" ? "active js-tab" : ""}
					onClick={() => setActiveTab("js")}
				>
					JavaScript
				</button>
			</div>

			<textarea
				className="code-editor"
				value={activeTab === "html" ? html : activeTab === "css" ? css : js}
				onChange={(e) => {
					const value = e.target.value;

					if (activeTab === "html") setHtml(value);
					else if (activeTab === "css") setCss(value);
					else setJs(value);
				}}
				placeholder={`Write your ${activeTab.toUpperCase()} code here...`}
				spellCheck={false}
			/>

			<div className="button-group">
				<button className="run-btn" onClick={runCode}>
					▶ Run Code
				</button>

				<button className="clear-btn" onClick={clearAll}>
					Clear All
				</button>
			</div>

			<div className="preview-header">
				<h2>Output Preview</h2>
			</div>

			<iframe title="Code Preview" srcDoc={output} sandbox="allow-scripts" />
		</div>
	);
}
