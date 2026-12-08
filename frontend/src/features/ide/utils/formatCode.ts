import type { Language } from "../../../types";

function formatPython(source: string) {
	let level = 0;
	let brackets = 0;
	const lines = source.replace(/\r\n?/g, "\n").split("\n");
	const formatted = lines.map((line) => {
		const text = line.trim();
		if (!text) return "";
		if (/^(elif\b|else\s*:|except\b|finally\s*:)/.test(text))
			level = Math.max(0, level - 1);
		const indent = level + (brackets > 0 ? 1 : 0);
		const output = `${"    ".repeat(indent)}${text}`;
		const code = text.replace(/(['"])(?:\\.|(?!\1).)*\1/g, "");
		brackets = Math.max(
			0,
			brackets +
				(code.match(/[([{]/g)?.length ?? 0) -
				(code.match(/[)\]}]/g)?.length ?? 0),
		);
		if (brackets === 0 && /:\s*(#.*)?$/.test(code)) level++;
		return output;
	});
	return formatted.join("\n").trimEnd() + (formatted.some(Boolean) ? "\n" : "");
}

function formatBraceLanguage(source: string) {
	const output: string[] = [];
	let current = "";
	let level = 0;
	let parens = 0;
	let quote = "";
	let escaped = false;
	let lineComment = false;
	let blockComment = false;
	const flush = () => {
		const text = current.trim();
		if (text) output.push(`${"    ".repeat(Math.max(0, level))}${text}`);
		current = "";
	};
	const text = source.replace(/\r\n?/g, "\n");
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		const next = text[i + 1];
		if (ch === "\n") {
			lineComment = false;
			flush();
			continue;
		}
		if (quote) {
			current += ch;
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === quote) quote = "";
			continue;
		}
		if (lineComment || blockComment) {
			current += ch;
			if (lineComment) continue;
			if (ch === "*" && next === "/") {
				current += next;
				i++;
				blockComment = false;
			}
			continue;
		}
		if (ch === "/" && next === "/") {
			current += "//";
			i++;
			lineComment = true;
			continue;
		}
		if (ch === "/" && next === "*") {
			current += "/*";
			i++;
			blockComment = true;
			continue;
		}
		if (ch === "'" || ch === '"' || ch === "`") {
			quote = ch;
			current += ch;
			continue;
		}
		if (ch === "(") parens++;
		if (ch === ")") parens = Math.max(0, parens - 1);
		if (ch === "{") {
			current = `${current.trimEnd()} {`;
			flush();
			level++;
		} else if (ch === "}") {
			flush();
			level = Math.max(0, level - 1);
			current = "}";
			const following = text.slice(i + 1).match(/\S/)?.[0];
			if (following !== ";") flush();
		} else if (ch === ";" && parens === 0) {
			current = `${current.trimEnd()};`;
			flush();
		} else {
			current += ch;
		}
	}
	flush();
	return output.join("\n").trimEnd() + (output.length ? "\n" : "");
}

export function formatSourceCode(source: string, language: Language) {
	if (language === "python") return formatPython(source);
	if (language === "ruby") return source.replace(/\r\n?/g, "\n");
	return formatBraceLanguage(source);
}
