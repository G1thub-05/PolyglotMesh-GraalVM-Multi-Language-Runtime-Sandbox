import { useState } from "react";

export default function App() {
	const [code, setCode] = useState("<h1>Welcome!</h1>\n<p>Hello World</p>");

	const [output, setOutput] = useState(code);

	return (
		<div style={{ padding: "20px", fontFamily: "Arial" }}>
			<h1>HTML Editor</h1>

			<textarea
				value={code}
				onChange={(e) => setCode(e.target.value)}
				style={{width: "100%", height: "200px", padding: "10px", fontSize: "16px",}}
			/>

			<br />
			<br />

			<button onClick={() => setOutput(code)}>Run Code</button>

			<button
				onClick={() => {
					setCode("");
					setOutput("");
				}}
			>
				Clear
			</button>

			<h2>Output Preview</h2>

			<iframe
				title="HTML Preview"
				srcDoc={output}
				style={{
					width: "100%",
					height: "300px",
					background: "white",
					border: "1px solid gray",
				}}
			/>
		</div>
	);
}
