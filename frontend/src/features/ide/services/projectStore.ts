import type { EditorFile } from "../types/editor";

export interface WorkspaceProject {
	id: string;
	name: string;
}

export interface ProjectWorkspace {
	files: EditorFile[];
	active: string;
}

const projectsKey = "polyglotmesh.projects";
const activeProjectKey = "polyglotmesh.activeProjectId";
const legacyProjectKey = "polyglotmesh.project";
const legacyWorkspaceKey = "polyglotmesh.workspace.files";
const projectWorkspacePrefix = "polyglotmesh.project-workspace.";
export const projectsChangedEvent = "polyglotmesh:projects-changed";

function announceChange() {
	window.dispatchEvent(new Event(projectsChangedEvent));
}

export function getProjects(): WorkspaceProject[] {
	try {
		const saved = localStorage.getItem(projectsKey);
		if (saved) {
			const parsed = JSON.parse(saved) as WorkspaceProject[];
			if (
				Array.isArray(parsed) &&
				parsed.length > 0 &&
				parsed.every(
					(project) =>
						typeof project.id === "string" && typeof project.name === "string",
				)
			)
				return parsed;
		}
		const firstProject = {
			id: "default",
			name: localStorage.getItem(legacyProjectKey) || "Pricing Engine",
		};
		localStorage.setItem(projectsKey, JSON.stringify([firstProject]));
		const oldWorkspace = localStorage.getItem(legacyWorkspaceKey);
		if (
			oldWorkspace &&
			!localStorage.getItem(`${projectWorkspacePrefix}${firstProject.id}`)
		) {
			localStorage.setItem(
				`${projectWorkspacePrefix}${firstProject.id}`,
				oldWorkspace,
			);
		}
		return [firstProject];
	} catch {
		return [{ id: "default", name: "Pricing Engine" }];
	}
}

export function getActiveProjectId() {
	const projects = getProjects();
	try {
		const savedId = localStorage.getItem(activeProjectKey);
		if (savedId && projects.some((project) => project.id === savedId))
			return savedId;
		localStorage.setItem(activeProjectKey, projects[0].id);
	} catch {
		// Use the first project when browser storage is unavailable.
	}
	return projects[0].id;
}

export function getActiveProject() {
	const projects = getProjects();
	const activeId = getActiveProjectId();
	return projects.find((project) => project.id === activeId) ?? projects[0];
}

export function switchProject(projectId: string) {
	if (!getProjects().some((project) => project.id === projectId)) return;
	localStorage.setItem(activeProjectKey, projectId);
	announceChange();
}

export function createProject(name: string) {
	const cleanName = name.trim();
	if (
		!cleanName ||
		getProjects().some(
			(project) => project.name.toLowerCase() === cleanName.toLowerCase(),
		)
	)
		return null;
	const id = globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}`;
	const project = { id, name: cleanName };
	const projects = [...getProjects(), project];
	localStorage.setItem(projectsKey, JSON.stringify(projects));
	localStorage.setItem(activeProjectKey, id);
	announceChange();
	return project;
}

export function renameProject(projectId: string, name: string) {
	const cleanName = name.trim();
	const projects = getProjects();
	if (
		!cleanName ||
		projects.some(
			(project) =>
				project.id !== projectId &&
				project.name.toLowerCase() === cleanName.toLowerCase(),
		)
	)
		return false;
	const updated = projects.map((project) =>
		project.id === projectId ? { ...project, name: cleanName } : project,
	);
	if (!updated.some((project) => project.id === projectId)) return false;
	localStorage.setItem(projectsKey, JSON.stringify(updated));
	localStorage.setItem(legacyProjectKey, cleanName);
	announceChange();
	return true;
}

export function deleteProject(projectId: string) {
	const projects = getProjects();
	if (
		projects.length <= 1 ||
		!projects.some((project) => project.id === projectId)
	)
		return false;
	const wasActive = getActiveProjectId() === projectId;
	const remaining = projects.filter((project) => project.id !== projectId);
	localStorage.setItem(projectsKey, JSON.stringify(remaining));
	localStorage.removeItem(`${projectWorkspacePrefix}${projectId}`);
	if (wasActive) {
		localStorage.setItem(activeProjectKey, remaining[0].id);
		localStorage.setItem(legacyProjectKey, remaining[0].name);
	}
	announceChange();
	return true;
}

export function getProjectWorkspace(
	projectId: string,
): ProjectWorkspace | null {
	try {
		const saved = localStorage.getItem(`${projectWorkspacePrefix}${projectId}`);
		if (!saved) return null;
		const parsed = JSON.parse(saved) as ProjectWorkspace;
		if (!Array.isArray(parsed.files) || !parsed.files.length) return null;
		const files = parsed.files.filter(
			(file) =>
				file &&
				typeof file.name === "string" &&
				typeof file.code === "string" &&
				typeof file.dirty === "boolean" &&
				["python", "javascript", "java", "ruby"].includes(file.language),
		);
		if (!files.length) return null;
		return {
			files,
			active: files.some((file) => file.name === parsed.active)
				? parsed.active
				: files[0].name,
		};
	} catch {
		return null;
	}
}

export function saveProjectWorkspace(
	projectId: string,
	workspace: ProjectWorkspace,
) {
	try {
		localStorage.setItem(
			`${projectWorkspacePrefix}${projectId}`,
			JSON.stringify(workspace),
		);
	} catch {
		// Keep editing if browser storage is unavailable or full.
	}
}
