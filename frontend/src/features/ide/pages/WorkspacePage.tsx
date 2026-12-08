import { useEffect, useMemo, useRef, useState } from "react";
import type {
	CSSProperties,
	PointerEvent as ReactPointerEvent,
	KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import {
	ChevronDown,
	Code2,
	Ellipsis,
	FilePlus2,
	Pencil,
	Play,
	Save,
	Trash2,
	WandSparkles,
} from "lucide-react";
import type { editor } from "monaco-editor";
import { getRuntime } from "../../runtime/runtimeApi";
import {
	getScripts,
	saveScript,
	updateScript,
} from "../../scripts/services/scriptApi";
import { runCode } from "../services/executionApi";
import type { EditorFile } from "../types/editor";
import type { ExecutionResponse, Language } from "../../../types";
import { EditorTabs } from "../components/EditorTabs";
import { CodeEditor } from "../components/CodeEditor";
import { ConsolePanel } from "../components/ConsolePanel";
import { ExecutionMetrics } from "../components/ExecutionMetrics";
import { AppDialog } from "../../../components/AppDialog";
import { useToast } from "../../../components/toast/ToastProvider";
import { scriptNameKey } from "../../scripts/utils/scriptNames";
import { formatSourceCode } from "../utils/formatCode";
import {
	getActiveProject,
	getActiveProjectId,
	getProjectWorkspace,
	projectsChangedEvent,
	saveProjectWorkspace,
} from "../services/projectStore";

const starterFiles: EditorFile[] = [
	{
		name: "pricing.py",
		language: "python",
		dirty: false,
		code: 'from math import prod\n\nbase_price = 49.99\ndemand_factor = 1.08\nregion_multiplier = 0.96\n\nfinal_price = round(base_price * demand_factor * region_multiplier, 2)\nprint(f"Dynamic price: ${final_price}")\n',
	},
	{
		name: "validate.js",
		language: "javascript",
		dirty: false,
		code: 'const cart = { subtotal: 53.91, currency: "USD", items: 3 };\n\nfunction validateOrder(order) {\n  if (order.items <= 0) throw new Error("Cart is empty");\n  if (order.subtotal < 10) throw new Error("Minimum order is $10");\n  return { ...order, valid: true };\n}\n\nconsole.log(validateOrder(cart));\n',
	},
	{
		name: "Main.java",
		language: "java",
		dirty: false,
		code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n    }\n}\n',
	},
	{
		name: "main.rb",
		language: "ruby",
		dirty: false,
		code: 'puts "Hello, Dev Studio!"\n',
	},
];
const languageNames: Record<Language, string> = {
	python: "Python",
	javascript: "JavaScript",
	java: "Java",
	ruby: "Ruby",
};
const fileExtensions: Record<Language, string> = {
	python: ".py",
	javascript: ".js",
	java: ".java",
	ruby: ".rb",
};
const starterCode: Record<Language, string> = {
	python: '# Created by Dev Studio\nprint("Hello, Dev Studio!")\n',
	javascript: '// Created by Dev Studio\nconsole.log("Hello, Dev Studio!");\n',
	java: '// Created by Dev Studio\nclass Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Dev Studio!");\n    }\n}\n',
	ruby: '# Created by Dev Studio\nputs "Hello, Dev Studio!"\n',
};

function withLanguageExtension(name: string, language: Language) {
	const baseName = name.trim().replace(/\.[^.]+$/, "");
	return baseName ? `${baseName}${fileExtensions[language]}` : "";
}

function loadProjectFiles(projectId: string) {
	const workspace = getProjectWorkspace(projectId);
	if (!workspace) return starterFiles;

	// Migrate an existing default workspace once so it gains the new Ruby starter,
	// while keeping files the user intentionally removes removed on later visits.
	const migrationKey = `polyglotmesh.ruby-starter-migrated.${projectId}`;
	if (localStorage.getItem(migrationKey) !== "true") {
		const hasOriginalStarters = starterFiles
			.slice(0, 3)
			.every((starter) =>
				workspace.files.some((file) => file.name === starter.name),
			);
		const alreadyHasRuby = workspace.files.some(
			(file) => file.language === "ruby",
		);
		if (hasOriginalStarters && !alreadyHasRuby) {
			workspace.files.push(starterFiles[3]);
			saveProjectWorkspace(projectId, workspace);
		}
		localStorage.setItem(migrationKey, "true");
	}

	return workspace.files;
}

export function WorkspacePage() {
	const [projectId, setProjectId] = useState(getActiveProjectId);
	const [files, setFiles] = useState(() =>
		loadProjectFiles(getActiveProjectId()),
	);
	const [active, setActive] = useState(
		() =>
			getProjectWorkspace(getActiveProjectId())?.active ?? starterFiles[0].name,
	);
	const [result, setResult] = useState<ExecutionResponse | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [projectName, setProjectName] = useState(() => getActiveProject().name);
	const [projectMenuOpen, setProjectMenuOpen] = useState(false);
	const [saveName, setSaveName] = useState<string | null>(null);
	const [overwriteTarget, setOverwriteTarget] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [saveError, setSaveError] = useState<string | null>(null);
	const [fileDialog, setFileDialog] = useState<"create" | "rename" | null>(
		null,
	);
	const [fileDialogName, setFileDialogName] = useState("");
	const [fileDialogLanguage, setFileDialogLanguage] =
		useState<Language>("python");
	const [fileDialogError, setFileDialogError] = useState<string | null>(null);
	const [pendingFileDelete, setPendingFileDelete] = useState<string | null>(
		null,
	);
	const [consoleHeight, setConsoleHeight] = useState(() => {
		const savedHeight = Number(
			localStorage.getItem("polyglotmesh.console-height"),
		);
		return Number.isFinite(savedHeight) &&
			savedHeight >= 170 &&
			savedHeight <= 520
			? savedHeight
			: 205;
	});
	const [isResizingConsole, setIsResizingConsole] = useState(false);
	const projectOptionsRef = useRef<HTMLDivElement>(null);
	const editorColumnRef = useRef<HTMLElement>(null);
	const resizePointerRef = useRef<number | null>(null);
	const resizeOffsetRef = useRef(0);
	useEffect(() => {
		const syncProject = () => {
			const project = getActiveProject();
			const workspace = getProjectWorkspace(project.id);
			setProjectId(project.id);
			setProjectName(project.name);
			setFiles(loadProjectFiles(project.id));
			setActive(workspace?.active ?? starterFiles[0].name);
			setResult(null);
			setError(null);
		};
		window.addEventListener(projectsChangedEvent, syncProject);
		window.addEventListener("storage", syncProject);
		return () => {
			window.removeEventListener(projectsChangedEvent, syncProject);
			window.removeEventListener("storage", syncProject);
		};
	}, []);
	useEffect(() => {
		saveProjectWorkspace(projectId, { files, active });
	}, [projectId, files, active]);
	useEffect(() => {
		localStorage.setItem("polyglotmesh.console-height", String(consoleHeight));
	}, [consoleHeight]);
	useEffect(() => {
		if (!projectMenuOpen) return;
		const closeOnOutsidePointer = (event: PointerEvent) => {
			if (!projectOptionsRef.current?.contains(event.target as Node)) {
				setProjectMenuOpen(false);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setProjectMenuOpen(false);
		};
		document.addEventListener("pointerdown", closeOnOutsidePointer);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeOnOutsidePointer);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [projectMenuOpen]);
	const [searchParams, setSearchParams] = useSearchParams();
	const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
	const queryClient = useQueryClient();
	const toast = useToast();
	const activeFile = useMemo(
		() => files.find((file) => file.name === active) ?? files[0],
		[files, active],
	);
	const scriptsQuery = useQuery({ queryKey: ["scripts"], queryFn: getScripts });
	const runtimeQuery = useQuery({ queryKey: ["runtime"], queryFn: getRuntime });
	const runMutation = useMutation({
		mutationFn: () =>
			activeFile.scriptId
				? runCode(activeFile.language, activeFile.code, activeFile.scriptId)
				: runCode(activeFile.language, activeFile.code),
		onSuccess: (value) => {
			setResult(value);
			setError(null);
			queryClient.invalidateQueries({ queryKey: ["executions"] });
			if (value.status === "SUCCESS") {
				toast(
					"success",
					"Code executed",
					`${languageNames[activeFile.language]} finished in ${value.executionTimeMs.toFixed(2)} ms.`,
				);
			} else {
				toast(
					"error",
					value.status === "TIMEOUT"
						? "Execution timed out"
						: "Execution failed",
					value.errorMessage ||
						value.stderr ||
						"Check the console for details.",
				);
			}
		},
		onError: (reason) => {
			setError(reason.message);
			setResult(null);
			toast("error", "Execution failed", reason.message);
		},
	});
	const saveMutation = useMutation({
		mutationFn: ({ name, scriptId }: { name: string; scriptId?: string }) => {
			const snapshot = {
				name,
				description: "Saved from the PolyglotMesh workspace",
				language: activeFile.language,
				sourceCode: activeFile.code,
			};
			return (
				scriptId ? updateScript(scriptId, snapshot) : saveScript(snapshot)
			).then((script) => ({
				script,
				fileName: activeFile.name,
				sourceCode: activeFile.code,
			}));
		},
		onSuccess: (saved) => {
			setFiles((current) =>
				current.map((file) =>
					file.name === saved.fileName
						? {
								...file,
								scriptId: saved.script.id,
								saved: true,
								dirty: file.code !== saved.sourceCode,
							}
						: file,
				),
			);
			queryClient.invalidateQueries({ queryKey: ["scripts"] });
			setSaveName(null);
			setOverwriteTarget(null);
			setSaveError(null);
			toast(
				"success",
				"Script saved",
				`${saved.script.name} is in your saved scripts.`,
				Save,
			);
		},
		onError: (reason) => {
			setSaveError(reason.message);
			toast("error", "Could not save script", reason.message, Save);
		},
	});
	useEffect(() => {
		const id = searchParams.get("script");
		const script = scriptsQuery.data?.items.find((item) => item.id === id);
		if (!script) return;
		const file: EditorFile = {
			name: script.name,
			language: script.language,
			code: script.sourceCode,
			dirty: false,
			scriptId: script.id,
			saved: true,
		};
		setFiles((current) =>
			current.some((item) => item.name === file.name)
				? current.map((item) => (item.name === file.name ? file : item))
				: [...current, file],
		);
		setActive(file.name);
		setSearchParams({}, { replace: true });
	}, [scriptsQuery.data, searchParams, setSearchParams]);
	const changeCode = (code: string) => {
		setFiles((current) =>
			current.map((file) =>
				file.name === active ? { ...file, code, dirty: true } : file,
			),
		);
	};
	const addTab = (requestedName?: string, language: Language = "python") => {
		const fallbackName = `untitled-${files.length + 1}`;
		const baseName = (requestedName?.trim() || fallbackName).replace(
			/\.[^.]+$/,
			"",
		);
		const name = withLanguageExtension(baseName, language);
		if (files.some((file) => file.name.toLowerCase() === name.toLowerCase())) {
			setFileDialogError(`A file named “${name}” already exists.`);
			return false;
		}
		setFiles((current) => [
			...current,
			{ name, language, code: starterCode[language], dirty: true },
		]);
		setActive(name);
		return true;
	};
	const createFile = () => {
		setFileDialogName("untitled");
		setFileDialogLanguage("python");
		setFileDialogError(null);
		setFileDialog("create");
	};
	const closeTab = (name: string) => {
		if (files.length === 1) return;
		const index = files.findIndex((file) => file.name === name);
		setFiles((current) => current.filter((file) => file.name !== name));
		if (active === name)
			setActive(files[Math.max(0, index - 1)]?.name ?? files[0].name);
	};
	const renameCurrentFile = () => {
		setFileDialogName(activeFile.name);
		setFileDialogError(null);
		setFileDialog("rename");
		setProjectMenuOpen(false);
	};
	const submitFileDialog = (value?: string) => {
		const requestedName = value?.trim() ?? "";
		if (fileDialog === "create") {
			if (!addTab(requestedName, fileDialogLanguage)) return;
			setProjectMenuOpen(false);
		} else if (fileDialog === "rename") {
			const name = withLanguageExtension(requestedName, activeFile.language);
			if (
				files.some(
					(file) =>
						file.name !== activeFile.name &&
						file.name.toLowerCase() === name.toLowerCase(),
				)
			) {
				setFileDialogError(`A file named “${name}” already exists.`);
				return;
			}
			setFiles((current) =>
				current.map((file) =>
					file.name === activeFile.name ? { ...file, name, dirty: true } : file,
				),
			);
			setActive(name);
			setProjectMenuOpen(false);
		}
		setFileDialog(null);
		setFileDialogError(null);
	};
	const deleteCurrentFile = () => {
		if (files.length <= 1) {
			toast(
				"info",
				"Keep one file open",
				"A project needs at least one workspace file.",
			);
			return;
		}
		setPendingFileDelete(activeFile.name);
		setProjectMenuOpen(false);
	};
	const formatCode = () => {
		try {
			const source = activeFile.code;
			const formatted = formatSourceCode(source, activeFile.language);
			changeCode(formatted);
			toast(
				formatted === source ? "info" : "success",
				formatted === source ? "Already formatted" : "Code formatted",
				formatted === source
					? "No formatting changes were needed."
					: `${activeFile.name} has been formatted.`,
			);
		} catch (reason) {
			toast(
				"error",
				"Formatting failed",
				reason instanceof Error
					? reason.message
					: "This file could not be formatted.",
			);
		}
	};
	const openSaveDialog = () => {
		setSaveError(null);
		setSaveName(activeFile.name);
		setOverwriteTarget(null);
	};
	const saveWithName = async (name: string) => {
		const savedName = withLanguageExtension(name, activeFile.language);
		if (!savedName) {
			setSaveError("Enter a valid file name.");
			return;
		}
		setSaveError(null);
		let savedScripts;
		try {
			savedScripts = await queryClient.fetchQuery({
				queryKey: ["scripts"],
				queryFn: getScripts,
			});
		} catch (reason) {
			const message =
				reason instanceof Error
					? reason.message
					: "Could not check saved scripts. Try again.";
			setSaveError(message);
			toast("error", "Could not save script", message, Save);
			return;
		}
		const existing = savedScripts.items.find(
			(script) => scriptNameKey(script.name) === scriptNameKey(savedName),
		);
		if (existing) {
			setOverwriteTarget({ id: existing.id, name: existing.name });
			return;
		}
		const linkedScript = savedScripts.items.find(
			(script) =>
				script.id === activeFile.scriptId &&
				scriptNameKey(script.name) === scriptNameKey(savedName),
		);
		saveMutation.mutate({ name: savedName, scriptId: linkedScript?.id });
	};
	const confirmOverwrite = () => {
		if (!saveName || !overwriteTarget) return;
		saveMutation.mutate({
			name: withLanguageExtension(saveName, activeFile.language),
			scriptId: overwriteTarget.id,
		});
		setSaveError(null);
	};
	const run = () => {
		runMutation.mutate();
	};
	const beginConsoleResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		const handleRect = event.currentTarget.getBoundingClientRect();
		resizePointerRef.current = event.pointerId;
		resizeOffsetRef.current = event.clientY - handleRect.top;
		event.currentTarget.setPointerCapture(event.pointerId);
		setIsResizingConsole(true);
	};
	const moveConsoleResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (resizePointerRef.current !== event.pointerId) return;
		const columnRect = editorColumnRef.current?.getBoundingClientRect();
		if (!columnRect) return;
		const consoleTop =
			event.clientY -
			resizeOffsetRef.current +
			event.currentTarget.offsetHeight;
		const maxHeight = Math.max(170, Math.min(520, columnRect.height - 250));
		setConsoleHeight(
			Math.min(maxHeight, Math.max(170, columnRect.bottom - consoleTop)),
		);
	};
	const endConsoleResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (resizePointerRef.current !== event.pointerId) return;
		resizePointerRef.current = null;
		setIsResizingConsole(false);
	};
	const keyboardResizeConsole = (event: ReactKeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
		event.preventDefault();
		setConsoleHeight((height) =>
			Math.min(
				520,
				Math.max(170, height + (event.key === "ArrowUp" ? 16 : -16)),
			),
		);
	};
	const connectionLabel = runtimeQuery.isError
		? "Offline"
		: runtimeQuery.data
			? "Connected"
			: "Connecting…";
	return (
		<div className="workspace-page">
			<div className="page-heading">
				<div>
					<div className="breadcrumb">
						<span>Workspace</span>
						<i>/</i>
						<b>{projectName}</b>
					</div>
					<h1>
						Runtime workspace{" "}
						<span
							className={`workspace-live ${runtimeQuery.isError ? "offline" : ""}`}
						>
							<i />
							{connectionLabel}
						</span>
					</h1>
					<p>
						Build, validate, and run multi-language pricing logic in one place.
					</p>
				</div>
				<div className="project-options-wrap" ref={projectOptionsRef}>
					<button
						className="secondary-button small-button"
						aria-expanded={projectMenuOpen}
						onClick={() => setProjectMenuOpen((open) => !open)}
					>
						<Ellipsis size={17} />
						File options
						<ChevronDown size={13} />
					</button>
					{projectMenuOpen && (
						<div className="project-options-menu" role="menu">
							<button role="menuitem" onClick={createFile}>
								<FilePlus2 size={14} /> New file
							</button>
							<button role="menuitem" onClick={renameCurrentFile}>
								<Pencil size={14} /> Rename current file
							</button>
							<button role="menuitem" onClick={deleteCurrentFile}>
								<Trash2 size={14} /> Delete current file
							</button>
						</div>
					)}
				</div>
			</div>
			<div className="ide-grid">
				<section
					ref={editorColumnRef}
					className={`editor-column${isResizingConsole ? " is-resizing" : ""}`}
					style={{ "--console-height": `${consoleHeight}px` } as CSSProperties}
				>
					<div className="editor-window">
						<div className="editor-toolbar">
							<div className="project-file">
								<span className="project-file-icon">
									<Code2 size={16} />
								</span>
								<span>
									<b>{projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}</b>
									<small>
										Polyglot project <i>·</i>{" "}
										{activeFile.dirty
											? "Unsaved changes"
											: activeFile.saved
												? "Saved in library"
												: "Not saved yet"}
									</small>
								</span>
							</div>
							<div className="editor-actions">
								<button
									className="toolbar-button"
									onClick={formatCode}
									aria-label="Format code"
								>
									<WandSparkles size={14} />
									Format Code
								</button>
								<button
									className="save-button"
									onClick={openSaveDialog}
									disabled={saveMutation.isPending}
								>
									<Save size={14} />
									{saveMutation.isPending ? "Saving…" : "Save"}
								</button>
								<button
									className="run-button"
									onClick={run}
									disabled={runMutation.isPending}
								>
									<Play size={14} fill="currentColor" />
									{runMutation.isPending ? "Running…" : "Run code"}
									<kbd>⌘ ↵</kbd>
								</button>
							</div>
						</div>
						<EditorTabs
							files={files}
							active={activeFile.name}
							onSelect={setActive}
							onClose={closeTab}
							onAdd={createFile}
						/>
						{activeFile.language === "java" && (
							<div className="reference-banner">
								<Code2 size={14} />
								<span>
									Java runner · single-file Main programs with console output
									and basic Math are supported.
								</span>
							</div>
						)}
						<CodeEditor
							language={
								activeFile.language === "javascript"
									? "javascript"
									: activeFile.language
							}
							value={activeFile.code}
							onChange={changeCode}
							onMount={(instance) => {
								editorRef.current = instance;
							}}
						/>
						<div className="editor-status">
							<span>
								<span className="status-pip" />
								{runMutation.isPending ? "Executing" : "Ready"}
							</span>
							<span>{languageNames[activeFile.language]}</span>
							<span>Ln {activeFile.code.split("\n").length}, Col 1</span>
							<span>Spaces: 4</span>
						</div>
					</div>
					<div
						className="console-resizer"
						role="separator"
						aria-orientation="horizontal"
						aria-label="Resize console panel"
						aria-valuemin={170}
						aria-valuemax={520}
						aria-valuenow={consoleHeight}
						tabIndex={0}
						onPointerDown={beginConsoleResize}
						onPointerMove={moveConsoleResize}
						onPointerUp={endConsoleResize}
						onPointerCancel={endConsoleResize}
						onKeyDown={keyboardResizeConsole}
					/>
					<ConsolePanel
						result={result}
						isRunning={runMutation.isPending}
						error={error}
						style={{ height: consoleHeight, flexBasis: consoleHeight }}
						onClear={() => {
							setResult(null);
							setError(null);
						}}
					/>
				</section>
				<ExecutionMetrics result={result} runtime={runtimeQuery.data} />
			</div>
			{saveName !== null && !overwriteTarget && (
				<AppDialog
					title="Save script"
					description="Choose the name to store this file in your saved scripts."
					confirmLabel="Continue"
					isPending={saveMutation.isPending}
					errorMessage={saveError}
					input={{
						value: saveName,
						onChange: setSaveName,
						label: "Script name",
					}}
					onConfirm={(value) => value && saveWithName(value)}
					onCancel={() => setSaveName(null)}
				/>
			)}
			{overwriteTarget && (
				<AppDialog
					title="Script already exists"
					description={`A saved script named “${overwriteTarget.name}” already exists. Overwrite it with the current file?`}
					confirmLabel="Overwrite"
					cancelLabel="Back"
					isPending={saveMutation.isPending}
					errorMessage={saveError}
					onConfirm={confirmOverwrite}
					onCancel={() => setOverwriteTarget(null)}
				/>
			)}
			{fileDialog && (
				<AppDialog
					title={fileDialog === "create" ? "New file" : "Rename current file"}
					description={
						fileDialog === "create"
							? "Choose a file name and language for your new workspace file."
							: "Choose a new name for this file."
					}
					confirmLabel={fileDialog === "create" ? "Create file" : "Save name"}
					errorMessage={fileDialogError}
					input={{
						value: fileDialogName,
						onChange: (value) => {
							setFileDialogName(value);
							setFileDialogError(null);
						},
						label: fileDialog === "create" ? "File name" : "File name",
					}}
					{...(fileDialog === "create"
						? {
								select: {
									value: fileDialogLanguage,
									onChange: (value: string) =>
										setFileDialogLanguage(value as Language),
									label: "Language",
									options: [
										{ value: "python", label: "Python" },
										{ value: "javascript", label: "JavaScript" },
										{ value: "java", label: "Java" },
										{ value: "ruby", label: "Ruby" },
									],
								},
							}
						: {})}
					onConfirm={submitFileDialog}
					onCancel={() => setFileDialog(null)}
				/>
			)}
			{pendingFileDelete && (
				<AppDialog
					title="Delete current file?"
					description={`“${pendingFileDelete}” will be removed from this project.`}
					confirmLabel="Delete file"
					cancelLabel="Cancel"
					onConfirm={() => {
						closeTab(pendingFileDelete);
						setPendingFileDelete(null);
					}}
					onCancel={() => setPendingFileDelete(null)}
				/>
			)}
		</div>
	);
}
