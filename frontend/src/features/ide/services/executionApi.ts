import { api } from "../../../services/api/client";
import type {
	ExecutionHistoryItem,
	ExecutionResponse,
	Language,
	PageResponse,
} from "../../../types";

export async function runCode(
	language: Language,
	code: string,
	scriptId?: string,
): Promise<ExecutionResponse> {
	const { data } = await api.post<ExecutionResponse>("/executions", {
		language,
		code,
		scriptId,
	});
	return data;
}
export async function getExecutions(): Promise<
	PageResponse<ExecutionHistoryItem>
> {
	const { data } =
		await api.get<PageResponse<ExecutionHistoryItem>>("/executions");
	return data;
}

export async function deleteExecution(id: string): Promise<void> {
	await api.delete(`/executions/${encodeURIComponent(id)}`);
}

export async function clearExecutionHistory(): Promise<void> {
	await api.delete("/executions");
}
