export type Language = "python" | "javascript" | "java" | "ruby";
export type ExecutionStatus = "SUCCESS" | "ERROR" | "TIMEOUT";
export interface ExecutionResponse {
	executionId: string;
	language: string;
	status: ExecutionStatus;
	stdout: string;
	stderr: string;
	executionTimeMs: number;
	cpuUsagePercent?: number | null;
	memoryUsageMb?: number | null;
	baselineServiceCallMs?: number | null;
	errorMessage: string | null;
	createdAt: string;
}
export interface ExecutionHistoryItem {
	id: string;
	scriptId: string | null;
	language: string;
	executionStatus: ExecutionStatus;
	executionTimeMs: number;
	stdout: string;
	stderr: string;
	errorMessage: string | null;
	createdAt: string;
}
export interface Script {
	id: string;
	name: string;
	description: string;
	language: Language;
	sourceCode: string;
	createdAt: string;
	updatedAt: string;
}
export interface PageResponse<T> {
	items: T[];
	page: number;
	size: number;
	totalItems: number;
	totalPages: number;
}
export interface RuntimeInfo {
	graalVmVersion: string | null;
	javaVersion: string;
	truffleStatus: string;
	sandboxMode: string;
	timeoutMs: number;
	maxCodeSize: number;
	maxOutputSize: number;
	maxConcurrentExecutions: number;
	languages: {
		id: string;
		displayName: string;
		executable: boolean;
		status: string;
	}[];
}
