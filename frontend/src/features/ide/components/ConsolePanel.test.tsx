import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConsolePanel } from "./ConsolePanel";

describe("ConsolePanel", () => {
	it("shows actual execution output", () => {
		render(
			<ConsolePanel
				result={{
					executionId: "exec-1",
					language: "python",
					status: "SUCCESS",
					stdout: "price=53.91",
					stderr: "",
					executionTimeMs: 2.4,
					errorMessage: null,
					createdAt: new Date().toISOString(),
				}}
				isRunning={false}
				error={null}
				onClear={() => {}}
			/>,
		);
		expect(screen.getByText("price=53.91")).toBeInTheDocument();
	});
	it("shows a loading state during execution", () => {
		render(
			<ConsolePanel result={null} isRunning error={null} onClear={() => {}} />,
		);
		expect(
			screen.getByText(/Executing in isolated guest context/),
		).toBeInTheDocument();
	});
});
