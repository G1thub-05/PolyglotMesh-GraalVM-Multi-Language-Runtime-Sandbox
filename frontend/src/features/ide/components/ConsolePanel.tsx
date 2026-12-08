import { useState } from "react";
import type { CSSProperties } from "react";
import {
	CheckCircle2,
	CircleAlert,
	Cpu,
	Clock3,
	Code2,
	Eraser,
	MemoryStick,
	Terminal,
	XCircle,
} from "lucide-react";
import type { ExecutionResponse } from "../../../types";

type ConsoleTab = "Console" | "Logs" | "Errors" | "Metrics";
export function ConsolePanel({
	result,
	isRunning,
	error,
	onClear,
	style,
}: {
	result: ExecutionResponse | null;
	isRunning: boolean;
	error: string | null;
	onClear: () => void;
	style?: CSSProperties;
}) {
	const [tab, setTab] = useState<ConsoleTab>("Console");
	const tabs: ConsoleTab[] = ["Console", "Logs", "Errors", "Metrics"];
	return (
		<section className="console-panel" style={style}>
			<div className="console-header">
				<div className="console-tabs">
					{tabs.map((name, index) => (
						<button
							key={name}
							onClick={() => setTab(name)}
							className={tab === name ? "active" : ""}
						>
							{name}
							{name === "Errors" && (result?.status === "ERROR" || error) && (
								<i className="error-count">1</i>
							)}
							{index === 0 && <Terminal size={14} />}
						</button>
					))}
				</div>
				<div className="console-tools">
					{isRunning && (
						<span className="running-label">
							<i />
							Running code
						</span>
					)}
					{result && (
						<span className={`run-state ${result.status.toLowerCase()}`}>
							{result.status === "SUCCESS" ? (
								<CheckCircle2 size={13} />
							) : (
								<XCircle size={13} />
							)}{" "}
							{result.status}
						</span>
					)}
					<button
						className="icon-button tiny"
						aria-label="Clear console"
						onClick={onClear}
					>
						<Eraser size={14} />
					</button>
				</div>
			</div>
			<div className="console-content">
				{isRunning ? (
					<div className="console-empty">
						<span className="spinner" />
						Executing in isolated guest context…
					</div>
				) : !result && !error ? (
					<div className="console-empty">
						<span className="console-empty-icon">
							<Code2 size={16} />
						</span>
						<span>Run your code to see output here</span>
						<small>stdout and stderr will appear in this console</small>
					</div>
				) : tab === "Metrics" ? (
					<div className="console-metrics-list">
						<div className="console-line">
							<Clock3 size={14} />
							<span>Execution duration</span>
							<b>
								{result
									? `${result.executionTimeMs.toFixed(2)} ms`
									: "Run code first"}
							</b>
						</div>
						<div className="console-line">
							<Cpu size={14} />
							<span>Execution thread CPU</span>
							<b>
								{result?.cpuUsagePercent != null
									? `${result.cpuUsagePercent.toFixed(1)}%`
									: "Unavailable"}
							</b>
						</div>
						<div className="console-line">
							<MemoryStick size={14} />
							<span>Execution-thread heap allocated</span>
							<b>
								{result?.memoryUsageMb != null
									? `${result.memoryUsageMb.toFixed(2)} MB`
									: "Unavailable"}
							</b>
						</div>
					</div>
				) : tab === "Errors" ? (
					<pre
						className={
							result?.status === "ERROR" || error
								? "error-output"
								: "muted-output"
						}
					>
						{error ??
							result?.errorMessage ??
							result?.stderr ??
							"No errors in this execution."}
					</pre>
				) : error ? (
					<pre className="error-output">{error}</pre>
				) : tab === "Logs" ? (
					<pre className="muted-output">
						{result
							? `[${new Date(result.createdAt).toLocaleTimeString()}] ${result.status} · ${result.language} · ${result.executionTimeMs.toFixed(2)} ms`
							: "No execution logs yet."}
					</pre>
				) : (
					<>
						<div className="output-label">
							<span className="green-bullet" />
							stdout
						</div>
						<pre className="output-text">
							{result?.stdout ||
								(!result?.stderr ? "Execution completed with no output." : "")}
						</pre>
						{result?.stderr && (
							<>
								<div className="output-label error-label">
									<CircleAlert size={12} />
									stderr
								</div>
								<pre className="error-output">{result.stderr}</pre>
							</>
						)}
					</>
				)}
			</div>
			<div className="console-status">
				<span>
					<span className="status-pip" />
					{isRunning ? "Executing" : "Ready"}
				</span>
				<span>UTF-8</span>
				<span>LF</span>
				<span>Python / JavaScript / Ruby / Java guest runtime</span>
			</div>
		</section>
	);
}
