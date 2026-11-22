import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, History, Search, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import {
	clearExecutionHistory,
	deleteExecution,
	getExecutions,
} from "../../ide/services/executionApi";
import type { ExecutionHistoryItem, PageResponse } from "../../../types";

type PendingHistoryDelete = { kind: "one"; id: string } | { kind: "all" };

export function ExecutionsPage() {
	const [search, setSearch] = useState("");
	const [notice, setNotice] = useState("");
	const [pendingDelete, setPendingDelete] =
		useState<PendingHistoryDelete | null>(null);
	const queryClient = useQueryClient();
	const query = useQuery({ queryKey: ["executions"], queryFn: getExecutions });
	const deleteMutation = useMutation({
		mutationFn: deleteExecution,
		onSuccess: (_, deletedId) => {
			setNotice("Execution deleted.");
			queryClient.setQueryData<PageResponse<ExecutionHistoryItem>>(
				["executions"],
				(current) =>
					current && {
						...current,
						items: current.items.filter((item) => item.id !== deletedId),
						totalItems: Math.max(0, current.totalItems - 1),
						totalPages: Math.ceil(
							Math.max(0, current.totalItems - 1) / current.size,
						),
					},
			);
			void queryClient.invalidateQueries({ queryKey: ["executions"] });
		},
	});
	const clearMutation = useMutation({
		mutationFn: clearExecutionHistory,
		onSuccess: () => {
			setNotice("Execution history cleared.");
			queryClient.setQueryData<PageResponse<ExecutionHistoryItem>>(
				["executions"],
				(current) =>
					current && {
						...current,
						items: [],
						totalItems: 0,
						totalPages: 0,
					},
			);
			void queryClient.invalidateQueries({ queryKey: ["executions"] });
		},
	});
	const rows =
		query.data?.items.filter(
			(item) =>
				item.language.includes(search.toLowerCase()) ||
				item.executionStatus.toLowerCase().includes(search.toLowerCase()),
		) ?? [];
	const confirmDelete = () => {
		if (!pendingDelete) return;
		setNotice("");
		if (pendingDelete.kind === "one") deleteMutation.mutate(pendingDelete.id);
		else clearMutation.mutate();
		setPendingDelete(null);
	};
	return (
		<div className="secondary-page">
			<div className="page-heading">
				<div>
					<div className="breadcrumb">
						<span>Workspace</span>
						<i>/</i>
						<b>Execution history</b>
					</div>
					<h1>Execution history</h1>
					<p>Inspect recent guest runtime executions and their results.</p>
				</div>
				<div className="history-heading-actions">
					<span className="count-pill">
						<History size={14} />
						{query.data?.totalItems ?? 0} runs
					</span>
					<button
						className="secondary-button small-button"
						disabled={!query.data?.totalItems || clearMutation.isPending}
						onClick={() => setPendingDelete({ kind: "all" })}
					>
						<Trash2 size={14} />
						{clearMutation.isPending ? "Deleting…" : "Clear history"}
					</button>
				</div>
			</div>
			<div className="history-card">
				<div className="history-toolbar">
					<div>
						<b>Recent executions</b>
						<small>Persisted execution records</small>
					</div>
					<div className="search-field compact">
						<Search size={15} />
						<input
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							placeholder="Filter history"
						/>
					</div>
				</div>
				{notice && (
					<div className="history-notice" role="status">
						{notice}
					</div>
				)}
				{(deleteMutation.isError || clearMutation.isError) && (
					<div className="page-state error-text" role="alert">
						{(deleteMutation.error ?? clearMutation.error)?.message ||
							"Unable to delete execution history. Restart or rebuild the backend, then try again."}
					</div>
				)}
				{query.isLoading ? (
					<div className="page-state">Loading execution history…</div>
				) : query.isError ? (
					<div className="page-state error-text">
						Unable to load history. Check the backend connection.
					</div>
				) : rows.length === 0 ? (
					<div className="page-state">No executions match this view yet.</div>
				) : (
					<div className="table-wrap">
						<table>
							<thead>
								<tr>
									<th>STATUS</th>
									<th>LANGUAGE</th>
									<th>EXECUTION ID</th>
									<th>DURATION</th>
									<th>TIME</th>
									<th>ACTION</th>
								</tr>
							</thead>
							<tbody>
								{rows.map((item) => (
									<tr key={item.id}>
										<td>
											<span
												className={`table-status ${item.executionStatus.toLowerCase()}`}
											>
												{item.executionStatus === "SUCCESS" ? (
													<CheckCircle2 size={14} />
												) : (
													<XCircle size={14} />
												)}{" "}
												{item.executionStatus}
											</span>
										</td>
										<td>
											<span className="language-chip">{item.language}</span>
										</td>
										<td className="mono">{item.id}</td>
										<td>{item.executionTimeMs.toFixed(2)} ms</td>
										<td>{new Date(item.createdAt).toLocaleString()}</td>
										<td>
											<button
												className="icon-button tiny history-delete"
												aria-label={`Delete execution ${item.id}`}
												title="Delete execution"
												disabled={deleteMutation.isPending}
												onClick={() =>
													setPendingDelete({ kind: "one", id: item.id })
												}
											>
												<Trash2 size={14} />
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
			{pendingDelete && (
				<div className="confirm-overlay">
					<section
						className="confirm-dialog"
						role="alertdialog"
						aria-modal="true"
						aria-labelledby="history-delete-title"
						aria-describedby="history-delete-description"
					>
						<span className="confirm-dialog-icon">
							<Trash2 size={17} />
						</span>
						<div className="confirm-dialog-copy">
							<h2 id="history-delete-title">
								{pendingDelete.kind === "all"
									? "Clear execution history?"
									: "Delete this execution?"}
							</h2>
							<p id="history-delete-description">
								{pendingDelete.kind === "all"
									? "All saved execution records will be permanently deleted."
									: `Execution ${pendingDelete.id} will be permanently deleted.`}
							</p>
						</div>
						<div className="confirm-dialog-actions">
							<button
								className="secondary-button small-button"
								autoFocus
								onClick={() => setPendingDelete(null)}
							>
								Cancel
							</button>
							<button
								className="danger-button"
								onClick={confirmDelete}
								disabled={deleteMutation.isPending || clearMutation.isPending}
							>
								{deleteMutation.isPending || clearMutation.isPending
									? "Deleting…"
									: "Delete"}
							</button>
						</div>
					</section>
				</div>
			)}
		</div>
	);
}
