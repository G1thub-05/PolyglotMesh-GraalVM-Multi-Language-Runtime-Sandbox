import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspacePage } from "./WorkspacePage";
import type { ExecutionResponse, Script } from "../../../types";

const mocks = vi.hoisted(() => ({
	runCode: vi.fn(),
	getScripts: vi.fn(),
	saveScript: vi.fn(),
	getRuntime: vi.fn(),
}));
vi.mock("../services/executionApi", () => ({ runCode: mocks.runCode }));
vi.mock("../../scripts/services/scriptApi", () => ({
	getScripts: mocks.getScripts,
	saveScript: mocks.saveScript,
}));
vi.mock("../../runtime/runtimeApi", () => ({ getRuntime: mocks.getRuntime }));
vi.mock("@monaco-editor/react", () => ({
	default: ({
		value,
		onChange,
	}: {
		value: string;
		onChange: (value: string) => void;
	}) => (
		<textarea
			aria-label="Code editor"
			value={value}
			onChange={(event) => onChange(event.target.value)}
		/>
	),
}));

const success: ExecutionResponse = {
	executionId: "exec-1",
	language: "python",
	status: "SUCCESS",
	stdout: "Dynamic price: $51.82",
	stderr: "",
	executionTimeMs: 1.8,
	errorMessage: null,
	createdAt: new Date().toISOString(),
};
function renderWorkspace() {
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return render(
		<QueryClientProvider client={client}>
			<MemoryRouter>
				<WorkspacePage />
			</MemoryRouter>
		</QueryClientProvider>,
	);
}

describe("WorkspacePage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.getScripts.mockResolvedValue({
			items: [],
			page: 0,
			size: 20,
			totalItems: 0,
			totalPages: 0,
		});
		mocks.getRuntime.mockResolvedValue({
			graalVmVersion: "24.2.1",
			javaVersion: "21",
			truffleStatus: "Graal Truffle Engine",
			sandboxMode: "Context restricted",
			timeoutMs: 5000,
			maxCodeSize: 50000,
			maxOutputSize: 65536,
			maxConcurrentExecutions: 4,
			languages: [],
		});
	});
	it("submits the active Python source and displays the API output", async () => {
		mocks.runCode.mockResolvedValue(success);
		renderWorkspace();
		fireEvent.click(await screen.findByRole("button", { name: /Run code/ }));
		expect(
			await screen.findByText("Dynamic price: $51.82"),
		).toBeInTheDocument();
		expect(mocks.runCode).toHaveBeenCalledWith(
			"python",
			expect.stringContaining("final_price"),
		);
	});
	it("sends the default Java console program to the execution API", async () => {
		mocks.runCode.mockResolvedValue({
			...success,
			language: "java",
			stdout: "Hello from Java!",
		});
		renderWorkspace();
		fireEvent.click(await screen.findByRole("button", { name: "Main.java" }));
		fireEvent.click(screen.getByRole("button", { name: /Run code/ }));
		expect(mocks.runCode).toHaveBeenCalledWith(
			"java",
			expect.stringContaining("Hello from Java!"),
		);
	});
	it("shows backend execution errors in the console", async () => {
		mocks.runCode.mockRejectedValue(new Error("Guest runtime unavailable"));
		renderWorkspace();
		fireEvent.click(await screen.findByRole("button", { name: /Run code/ }));
		expect(
			await screen.findByText("Guest runtime unavailable"),
		).toBeInTheDocument();
	});
	it("saves the current editor source into the script library", async () => {
		const saved: Script = {
			id: "script-1",
			name: "pricing-rules.py",
			description: "Saved from the PolyglotMesh workspace",
			language: "python",
			sourceCode: 'print("saved")',
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};
		mocks.saveScript.mockResolvedValue(saved);
		vi.stubGlobal("prompt", vi.fn().mockReturnValue("pricing-rules"));
		renderWorkspace();
		fireEvent.click(await screen.findByRole("button", { name: /Save/ }));
		expect(await screen.findByText(/Saved in library/)).toBeInTheDocument();
		expect(mocks.saveScript).toHaveBeenCalledWith(
			expect.objectContaining({ name: "pricing-rules.py", language: "python" }),
		);
		vi.unstubAllGlobals();
	});
});
