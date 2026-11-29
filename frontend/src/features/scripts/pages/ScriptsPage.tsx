import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	ArrowUpRight,
	Braces,
	Clock3,
	Pencil,
	Plus,
	Search,
	Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { deleteScript, getScripts, updateScript } from "../services/scriptApi";
import type { Language, Script } from "../../../types";
import { AppDialog } from "../../../components/AppDialog";
import { scriptNameKey } from "../utils/scriptNames";

export function ScriptsPage() {
	const [search, setSearch] = useState("");
	const [renameTarget, setRenameTarget] = useState<Script | null>(null);
	const [renameName, setRenameName] = useState("");
	const [overwriteTarget, setOverwriteTarget] = useState<Script | null>(null);
	const navigate = useNavigate();
	const client = useQueryClient();
	const query = useQuery({ queryKey: ["scripts"], queryFn: getScripts });
	const remove = useMutation({
		mutationFn: deleteScript,
		onSuccess: () => client.invalidateQueries({ queryKey: ["scripts"] }),
	});
	const rename = useMutation({
		mutationFn: async ({
			id,
			overwriteId,
			script,
		}: {
			id: string;
			overwriteId?: string;
			script: {
				name: string;
				description: string;
				language: Language;
				sourceCode: string;
			};
		}) => {
			const saved = await updateScript(overwriteId ?? id, script);
			if (overwriteId && overwriteId !== id) await deleteScript(id);
			return saved;
		},
		onSuccess: () => client.invalidateQueries({ queryKey: ["scripts"] }),
	});
	const submitRename = (value?: string) => {
		if (!renameTarget || !value?.trim()) return;
		const extension =
			renameTarget.language === "python"
				? ".py"
				: renameTarget.language === "javascript"
					? ".js"
					: renameTarget.language === "ruby"
						? ".rb"
						: ".java";
		const name = `${value.trim().replace(/\.[^.]+$/, "")}${extension}`;
		const conflict = query.data?.items.find(
			(item) =>
				item.id !== renameTarget.id &&
				scriptNameKey(item.name) === scriptNameKey(name),
		);
		if (conflict) {
			setRenameName(name);
			setOverwriteTarget(conflict);
			return;
		}
		rename.mutate({
			id: renameTarget.id,
			script: {
				name,
				description: renameTarget.description,
				language: renameTarget.language,
				sourceCode: renameTarget.sourceCode,
			},
		});
		setRenameTarget(null);
	};
	const confirmRenameOverwrite = () => {
		if (!renameTarget || !overwriteTarget) return;
		rename.mutate({
			id: renameTarget.id,
			overwriteId: overwriteTarget.id,
			script: {
				name: renameName,
				description: renameTarget.description,
				language: renameTarget.language,
				sourceCode: renameTarget.sourceCode,
			},
		});
		setRenameTarget(null);
		setOverwriteTarget(null);
	};
	const items = useMemo(
		() =>
			query.data?.items.filter((item) =>
				`${item.name} ${item.language} ${item.description}`
					.toLowerCase()
					.includes(search.toLowerCase()),
			) ?? [],
		[query.data, search],
	);
	return (
		<div className="secondary-page">
			<div className="page-heading">
				<div>
					<div className="breadcrumb">
						<span>Workspace</span>
						<i>/</i>
						<b>Saved scripts</b>
					</div>
					<h1>Script library</h1>
					<p>Your reusable snippets, stored in your PolyglotMesh workspace.</p>
				</div>
				<Link to="/" className="primary-link">
					<Plus size={16} />
					New script
				</Link>
			</div>
			<div className="library-toolbar">
				<div className="search-field">
					<Search size={16} />
					<input
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						placeholder="Search scripts…"
						aria-label="Search scripts"
					/>
				</div>
				<span>{query.data?.totalItems ?? 0} scripts</span>
			</div>
			{query.isLoading ? (
				<div className="page-state">Loading scripts from the API…</div>
			) : query.isError ? (
				<div className="page-state error-text">
					Unable to load scripts. Check the backend connection.
				</div>
			) : items.length === 0 ? (
				<div className="empty-card">
					<span>
						<Braces size={21} />
					</span>
					<b>
						{search ? "No scripts match your search" : "No saved scripts yet"}
					</b>
					<small>Save code from the workspace and it will appear here.</small>
					<Link to="/">
						Open workspace <ArrowUpRight size={14} />
					</Link>
				</div>
			) : (
				<div className="script-grid">
					{items.map((script) => (
						<article className="script-card" key={script.id}>
							<div className="script-card-head">
								<span className={`script-lang-icon ${script.language}`}>
									{script.language === "python"
										? "Py"
										: script.language === "javascript"
											? "JS"
											: script.language === "ruby"
												? "Rb"
												: "J"}
								</span>
								<div className="script-card-actions">
									<button
										className="icon-button tiny"
										aria-label={`Rename ${script.name}`}
										title="Rename script"
										disabled={rename.isPending}
										onClick={() => {
											setRenameTarget(script);
											setRenameName(script.name);
										}}
									>
										<Pencil size={14} />
									</button>
									<button
										className="icon-button tiny"
										aria-label={`Delete ${script.name}`}
										title="Delete script"
										onClick={() => remove.mutate(script.id)}
									>
										<Trash2 size={14} />
									</button>
								</div>
							</div>
							<h3>{script.name}</h3>
							<p>{script.description || "No description provided."}</p>
							<div className="script-preview">
								{script.sourceCode.split("\n").slice(0, 4).join("\n")}
							</div>
							<div className="script-meta">
								<span>
									<Clock3 size={12} />
									{new Date(script.updatedAt).toLocaleDateString()}
								</span>
								<span className="language-chip">{script.language}</span>
							</div>
							<button
								className="card-open"
								onClick={() =>
									navigate(`/?script=${encodeURIComponent(script.id)}`)
								}
							>
								Open in workspace <ArrowUpRight size={14} />
							</button>
						</article>
					))}
				</div>
			)}
			{rename.isError && (
				<div className="script-action-error" role="alert">
					Unable to rename script: {rename.error.message}
				</div>
			)}
			{renameTarget && !overwriteTarget && (
				<AppDialog
					title="Rename saved script"
					description="Enter a new name for this saved script."
					confirmLabel={rename.isPending ? "Saving…" : "Save name"}
					input={{
						value: renameName,
						onChange: setRenameName,
						label: "Script name",
					}}
					onConfirm={submitRename}
					onCancel={() => setRenameTarget(null)}
				/>
			)}
			{renameTarget && overwriteTarget && (
				<AppDialog
					title="Script name already exists"
					description={`“${overwriteTarget.name}” has the same name. Overwrite it with “${renameTarget.name}”? The current entry will be replaced.`}
					confirmLabel={rename.isPending ? "Overwriting…" : "Overwrite"}
					cancelLabel="Back"
					onConfirm={confirmRenameOverwrite}
					onCancel={() => setOverwriteTarget(null)}
				/>
			)}
		</div>
	);
}
