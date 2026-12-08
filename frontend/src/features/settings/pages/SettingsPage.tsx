import { useQuery } from "@tanstack/react-query";
import {
	CheckCircle2,
	CircleHelp,
	Cpu,
	LockKeyhole,
	ServerCog,
	Shield,
} from "lucide-react";
import { getRuntime } from "../../runtime/runtimeApi";

export function SettingsPage() {
	const query = useQuery({ queryKey: ["runtime"], queryFn: getRuntime });
	const runtime = query.data;
	return (
		<div className="secondary-page">
			<div className="page-heading">
				<div>
					<div className="breadcrumb">
						<span>Workspace</span>
						<i>/</i>
						<b>Settings</b>
					</div>
					<h1>Runtime settings</h1>
					<p>Configuration reported by the connected backend.</p>
				</div>
			</div>
			{query.isError ? (
				<div className="page-state error-text">
					Runtime configuration is unavailable. Verify the API connection.
				</div>
			) : (
				<div className="settings-grid">
					<section className="settings-card">
						<div className="settings-card-title">
							<ServerCog size={17} />
							<div>
								<b>Runtime environment</b>
								<small>Values come from the backend runtime endpoint</small>
							</div>
						</div>
						<div className="setting-row">
							<span>GraalVM</span>
							<b>{runtime?.graalVmVersion ?? "Loading…"}</b>
						</div>
						<div className="setting-row">
							<span>Java</span>
							<b>{runtime?.javaVersion ?? "Loading…"}</b>
						</div>
						<div className="setting-row">
							<span>Truffle runtime</span>
							<b>{runtime?.truffleStatus ?? "Loading…"}</b>
						</div>
						<div className="setting-row">
							<span>Execution timeout</span>
							<b>{runtime ? `${runtime.timeoutMs} ms` : "Loading…"}</b>
						</div>
						<div className="setting-row">
							<span>Maximum code size</span>
							<b>
								{runtime
									? `${(runtime.maxCodeSize / 1000).toFixed(0)} KB`
									: "Loading…"}
							</b>
						</div>
						<div className="setting-row">
							<span>Max parallel executions</span>
							<b>{runtime?.maxConcurrentExecutions ?? "Loading…"}</b>
						</div>
					</section>
					<section className="settings-card">
						<div className="settings-card-title">
							<LockKeyhole size={17} />
							<div>
								<b>Language capabilities</b>
								<small>Availability and execution mode</small>
							</div>
						</div>
						{runtime?.languages.map((language) => (
							<div className="setting-row" key={language.id}>
								<span>{language.displayName}</span>
								<b
									className={language.executable ? "available" : "unavailable"}
								>
									{language.executable ? (
										<CheckCircle2 size={14} />
									) : (
										<CircleHelp size={14} />
									)}{" "}
									{language.status}
								</b>
							</div>
						))}
						<div className="security-callout">
							<Shield size={15} />
							<span>
								Guest contexts disable host class access, filesystem, sockets,
								environment access, and native access. Same-process limits are
								not an OS security boundary.
							</span>
						</div>
					</section>
					<section className="settings-card full-width">
						<div className="settings-card-title">
							<Cpu size={17} />
							<div>
								<b>Resource measurements</b>
								<small>
									Execution-thread CPU and heap allocations are measured per run
								</small>
							</div>
						</div>
						<div className="setting-row">
							<span>Execution duration</span>
							<b className="available">
								<CheckCircle2 size={14} />
								Measured
							</b>
						</div>
						<div className="setting-row">
							<span>CPU utilization per run</span>
							<b className="available">
								<CheckCircle2 size={14} />
								Execution thread CPU
							</b>
						</div>
						<div className="setting-row">
							<span>Heap allocated per run</span>
							<b className="available">
								<CheckCircle2 size={14} />
								Execution-thread allocation counter
							</b>
						</div>
					</section>
				</div>
			)}
		</div>
	);
}
