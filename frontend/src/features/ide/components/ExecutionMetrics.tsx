import {
	Activity,
	Cpu,
	Gauge,
	Layers3,
	MemoryStick,
	Shield,
	Timer,
} from "lucide-react";
import type { ExecutionResponse, RuntimeInfo } from "../../../types";

function MetricCard({
	label,
	value,
	detail,
	icon: Icon,
	tone = "violet",
}: {
	label: string;
	value: string;
	detail: string;
	icon: typeof Timer;
	tone?: string;
}) {
	return (
		<div className="metric-card">
			<div className={`metric-icon ${tone}`}>
				<Icon size={15} />
			</div>
			<div className="metric-copy">
				<small>{label}</small>
				<strong>{value}</strong>
				<span>{detail}</span>
			</div>
		</div>
	);
}
export function ExecutionMetrics({
	result,
	runtime,
}: {
	result: ExecutionResponse | null;
	runtime: RuntimeInfo | undefined;
}) {
	const language =
		result?.language === "python"
			? "Python"
			: result?.language === "javascript"
				? "JavaScript"
				: result?.language === "java"
					? "Java"
					: result?.language === "ruby"
						? "Ruby"
						: "Run code to identify";
	return (
		<aside className="metrics-panel">
			<div className="panel-title">
				<div>
					<span className="eyebrow">OBSERVABILITY</span>
					<h3>Execution metrics</h3>
				</div>
				<span className="live-indicator">
					<i />
					API DATA
				</span>
			</div>
			<div className="metric-stack">
				<MetricCard
					label="EXECUTION TIME"
					value={
						result
							? `${result.executionTimeMs.toFixed(2)} ms`
							: "Run code to measure"
					}
					detail={result ? "Measured wall-clock" : "Execution duration"}
					icon={Timer}
				/>
				<MetricCard
					label="CPU USAGE"
					value={
						result?.cpuUsagePercent != null
							? `${result.cpuUsagePercent.toFixed(1)}%`
							: "Run code to measure"
					}
					detail="Execution thread CPU time"
					icon={Cpu}
					tone="blue"
				/>
				<MetricCard
					label="HEAP ALLOCATED"
					value={
						result?.memoryUsageMb != null
							? `${result.memoryUsageMb.toFixed(2)} MB`
							: "Run code to measure"
					}
					detail="Execution-thread heap allocations"
					icon={MemoryStick}
					tone="amber"
				/>
				<MetricCard
					label="EXECUTED LANGUAGE"
					value={language}
					detail={result ? `Status · ${result.status}` : "No execution yet"}
					icon={Layers3}
					tone="green"
				/>
			</div>
			<div className="performance-card">
				<div className="performance-head">
					<span className="perf-icon">
						<Gauge size={15} />
					</span>
					<span>
						<b>Performance comparison</b>
						<small>Measurement status</small>
					</span>
				</div>
				<div className="comparison-row">
					<span>PolyglotMesh</span>
					<b>
						{result
							? `${result.executionTimeMs.toFixed(2)} ms`
							: "Not measured"}
					</b>
				</div>
				<div className="comparison-row subdued">
					<span>Separate service call</span>
					<b>
						{result?.baselineServiceCallMs != null
							? `${result.baselineServiceCallMs.toFixed(2)} ms`
							: "Not measured"}
					</b>
				</div>
				<div className="no-benchmark">
					<Activity size={12} />
					{result?.baselineServiceCallMs != null
						? "Measured on the separate benchmark service"
						: "Separate benchmark service unavailable"}
				</div>
			</div>
			<div className="runtime-info">
				<div className="runtime-info-head">
					<Shield size={14} />
					<b>Runtime information</b>
				</div>
				<div className="info-row">
					<span>GraalVM</span>
					<b>{runtime?.graalVmVersion ?? "Unavailable"}</b>
				</div>
				<div className="info-row">
					<span>Java</span>
					<b>{runtime?.javaVersion ?? "Unavailable"}</b>
				</div>
				<div className="info-row">
					<span>Truffle</span>
					<b>{runtime?.truffleStatus ?? "Unavailable"}</b>
				</div>
				<div className="info-row">
					<span>Timeout limit</span>
					<b>{runtime ? `${runtime.timeoutMs / 1000}s` : "Unavailable"}</b>
				</div>
			</div>
		</aside>
	);
}
