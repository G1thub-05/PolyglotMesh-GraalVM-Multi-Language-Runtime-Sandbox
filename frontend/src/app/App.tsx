import { useState } from "react";
import "./App.css";

export default function App() {
	const [code, setCode] = useState("<h1>Welcome!</h1>\n<p>Hello World</p>");

	const [output, setOutput] = useState(code);

	return (
		<div className="app">
			<h1>HTML Editor</h1>

			<div className="editor-header">
				<h2>Code Editor</h2>
			</div>

			<textarea
				value={code}
				onChange={(e) => setCode(e.target.value)}
				placeholder="Write your HTML code here..."
				spellCheck={false}
			/>

			<div className="button-group">
				<button className="run-btn" onClick={() => setOutput(code)}>
					▶ Run Code
				</button>

				<button
					className="clear-btn"
					onClick={() => {
						setCode("");
						setOutput("");
					}}
				>
					Clear
				</button>
			</div>

			<div className="preview-header">
				<h2>Output Preview</h2>
			</div>

			<iframe title="HTML Preview" srcDoc={output} sandbox="" />
		</div>
	);
}
