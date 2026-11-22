import Editor, { type OnMount } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { useCallback, useEffect, useState } from "react";

export function CodeEditor({
	language,
	value,
	onChange,
	onMount,
}: {
	language: string;
	value: string;
	onChange: (value: string) => void;
	onMount: (editor: editor.IStandaloneCodeEditor) => void;
}) {
	const [editorTheme, setEditorTheme] = useState(() =>
		document.documentElement.dataset.theme === "light"
			? "polyglot-light"
			: "polyglot-dark",
	);
	useEffect(() => {
		const syncTheme = () =>
			setEditorTheme(
				document.documentElement.dataset.theme === "light"
					? "polyglot-light"
					: "polyglot-dark",
			);
		window.addEventListener("polyglotmesh:theme-changed", syncTheme);
		return () =>
			window.removeEventListener("polyglotmesh:theme-changed", syncTheme);
	}, []);
	const handleMount: OnMount = useCallback(
		(instance, monaco) => {
			monaco.editor.defineTheme("polyglot-light", {
				base: "vs",
				inherit: true,
				rules: [],
				colors: {
					"editor.background": "#ffffff",
					"editorGutter.background": "#ffffff",
					"editor.lineHighlightBackground": "#eef3f7",
					"editor.lineHighlightBorder": "#00000000",
					"editorLineNumber.activeForeground": "#424d57",
				},
			});
			monaco.editor.defineTheme("polyglot-dark", {
				base: "vs-dark",
				inherit: true,
				rules: [],
				colors: {
					"editor.background": "#11171d",
					"editorGutter.background": "#11171d",
					"editor.lineHighlightBackground": "#1b242d",
					"editor.lineHighlightBorder": "#00000000",
					"editorLineNumber.activeForeground": "#c6d1da",
				},
			});
			onMount(instance);
		},
		[onMount],
	);
	return (
		<div className="code-editor">
			<Editor
				height="100%"
				language={language}
				value={value}
				onChange={(value) => onChange(value ?? "")}
				onMount={handleMount}
				theme={editorTheme}
				options={{
					fontSize: 13,
					fontFamily: "JetBrains Mono, Cascadia Code, monospace",
					fontLigatures: true,
					lineNumbers: "on",
					minimap: { enabled: false },
					scrollBeyondLastLine: false,
					automaticLayout: true,
					tabSize: 4,
					wordWrap: "on",
					padding: { top: 16, bottom: 16 },
					renderLineHighlight: "all",
					smoothScrolling: true,
					contextmenu: true,
					"semanticHighlighting.enabled": true,
					quickSuggestions: true,
					formatOnPaste: true,
					formatOnType: false,
				}}
			/>
		</div>
	);
}
