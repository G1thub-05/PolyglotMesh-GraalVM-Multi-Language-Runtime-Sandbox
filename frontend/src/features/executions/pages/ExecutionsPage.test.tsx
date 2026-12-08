import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ExecutionsPage } from "./ExecutionsPage";

vi.mock("../../ide/services/executionApi", () => ({
	getExecutions: async () => ({
		items: [
			{
				id: "exec-17",
				scriptId: null,
				language: "python",
				executionStatus: "SUCCESS",
				executionTimeMs: 4.2,
				stdout: "ok",
				stderr: "",
				errorMessage: null,
				createdAt: "2026-11-11T06:00:00.000Z",
			},
		],
		page: 0,
		size: 20,
		totalItems: 1,
		totalPages: 1,
	}),
}));

describe("ExecutionsPage", () => {
	it("renders persisted execution history returned by the API", async () => {
		const client = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		});
		render(
			<QueryClientProvider client={client}>
				<MemoryRouter>
					<ExecutionsPage />
				</MemoryRouter>
			</QueryClientProvider>,
		);
		expect(await screen.findByText("exec-17")).toBeInTheDocument();
		expect(screen.getByText("SUCCESS")).toBeInTheDocument();
	});
});
