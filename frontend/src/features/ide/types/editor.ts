import type { Language } from "../../../types";
export interface EditorFile {
	name: string;
	language: Language;
	code: string;
	dirty: boolean;
	scriptId?: string;
	saved?: boolean;
}
