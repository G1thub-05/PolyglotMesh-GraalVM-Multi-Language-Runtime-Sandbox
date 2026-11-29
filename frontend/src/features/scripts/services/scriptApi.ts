import { api } from "../../../services/api/client";
import type { Language, PageResponse, Script } from "../../../types";

export async function getScripts(): Promise<PageResponse<Script>> {
	const { data } = await api.get<PageResponse<Script>>("/scripts", {
		params: { page: 0, size: 100 },
	});
	return data;
}
export async function saveScript(script: {
	name: string;
	description: string;
	language: Language;
	sourceCode: string;
}): Promise<Script> {
	const { data } = await api.post<Script>("/scripts", script);
	return data;
}
export async function updateScript(
	id: string,
	script: {
		name: string;
		description: string;
		language: Language;
		sourceCode: string;
	},
): Promise<Script> {
	const { data } = await api.put<Script>(`/scripts/${id}`, script);
	return data;
}
export async function deleteScript(id: string): Promise<void> {
	await api.delete(`/scripts/${id}`);
}
