import { api } from "../../services/api/client";
import type { RuntimeInfo } from "../../types";

export async function getRuntime(): Promise<RuntimeInfo> {
	const { data } = await api.get<RuntimeInfo>("/runtime");
	return data;
}
