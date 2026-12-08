import { useQuery } from "@tanstack/react-query";
import { Activity, BarChart3, CheckCircle2, Clock3 } from "lucide-react";
import { getExecutions } from "../../ide/services/executionApi";

export function AnalyticsPage() {
	const query = useQuery({ queryKey: ["executions"], queryFn: getExecutions });
	const items = query.data?.items ?? [];
	const success = items.filter(
		(item) => item.executionStatus === "SUCCESS",
	).length;
	const average = items.length
		? items.reduce((sum, item) => sum + item.executionTimeMs, 0) / items.length
		: null;
	return (
		<div className="secondary-page">
			<div className="page-heading">
				<div>
					<div className="breadcrumb">
						<span>Workspace</span>
						<i>/</i>
						<b>Analytics</b>
					</div>
					<h1>Runtime analytics</h1>
					<p>Execution insights calculated from persisted history records.</p>
				</div>
				<span className="count-pill">
					<Activity size={14} />
					API-backed data
				</span>
			</div>
			{query.isError ? (
				<div className="page-state error-text">
					Analytics are unavailable while the API is disconnected.
				</div>
			) : (
				<>
					<div className="analytics-grid">
						<div className="analytics-stat">
							<span>
								<BarChart3 size={16} />
							</span>
							<small>EXECUTIONS LOADED</small>
							<b>{query.isLoading ? "—" : items.length}</b>
							<em>Current history page</em>
						</div>
						<div className="analytics-stat">
							<span className="green-tone">
								<CheckCircle2 size={16} />
							</span>
							<small>SUCCESSFUL RUNS</small>
							<b>{query.isLoading ? "—" : success}</b>
							<em>Of loaded records</em>
						</div>
						<div className="analytics-stat">
							<span className="blue-tone">
								<Clock3 size={16} />
							</span>
							<small>AVERAGE DURATION</small>
							<b>{average === null ? "—" : `${average.toFixed(2)} ms`}</b>
							<em>Measured wall-clock time</em>
						</div>
					</div>
					<div className="analytics-note">
						<Activity size={18} />
						<div>
							<b>Execution metrics and service benchmark</b>
							<p>
								Polyglot duration, execution-thread CPU, and thread-allocated
								heap are measured per run. A separate backend instance provides
								the service-call comparison when running with Docker Compose.
							</p>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
