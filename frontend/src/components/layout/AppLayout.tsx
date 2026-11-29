import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
	Braces,
	ChartNoAxesCombined,
	ChevronDown,
	FolderKanban,
	FolderPlus,
	History,
	Moon,
	PanelsTopLeft,
	Pencil,
	Settings2,
	Sparkles,
	Sun,
	TerminalSquare,
	Trash2,
} from "lucide-react";
import { RuntimeStatusCard } from "../../features/runtime/components/RuntimeStatusCard";
import { VSCodeLogo } from "../brand/VSCodeLogo";
import { AppDialog } from "../AppDialog";
import { useEffect, useRef, useState } from "react";
import {
	createProject,
	deleteProject,
	getActiveProjectId,
	getProjects,
	projectsChangedEvent,
	renameProject,
	switchProject,
} from "../../features/ide/services/projectStore";

const primary = [
	{ to: "/", label: "Workspace", icon: TerminalSquare },
	{ to: "/scripts", label: "Saved scripts", icon: Braces },
	{ to: "/executions", label: "Execution history", icon: History },
];
const themeChangedEvent = "polyglotmesh:theme-changed";

export function AppLayout() {
	const location = useLocation();
	const isWorkspace = location.pathname === "/";
	const [projects, setProjects] = useState(getProjects);
	const [activeProjectId, setActiveProjectId] = useState(getActiveProjectId);
	const [projectSwitcherOpen, setProjectSwitcherOpen] = useState(false);
	const [projectDialog, setProjectDialog] = useState<
		"create" | "rename" | null
	>(null);
	const [projectDialogName, setProjectDialogName] = useState("");
	const [projectDialogError, setProjectDialogError] = useState<string | null>(
		null,
	);
	const [pendingProjectDelete, setPendingProjectDelete] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const projectSwitcherRef = useRef<HTMLDivElement>(null);
	const [theme, setTheme] = useState<"dark" | "light">(() => {
		const saved = localStorage.getItem("polyglotmesh.theme");
		const initial = saved === "dark" ? "dark" : "light";
		document.documentElement.dataset.theme = initial;
		return initial;
	});
	const activeProject =
		projects.find((project) => project.id === activeProjectId) ?? projects[0];
	useEffect(() => {
		const syncProjects = () => {
			setProjects(getProjects());
			setActiveProjectId(getActiveProjectId());
		};
		window.addEventListener(projectsChangedEvent, syncProjects);
		window.addEventListener("storage", syncProjects);
		return () => {
			window.removeEventListener(projectsChangedEvent, syncProjects);
			window.removeEventListener("storage", syncProjects);
		};
	}, []);
	useEffect(() => {
		if (!projectSwitcherOpen) return;
		const closeOnOutsidePointer = (event: PointerEvent) => {
			if (!projectSwitcherRef.current?.contains(event.target as Node)) {
				setProjectSwitcherOpen(false);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setProjectSwitcherOpen(false);
		};
		document.addEventListener("pointerdown", closeOnOutsidePointer);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeOnOutsidePointer);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [projectSwitcherOpen]);
	const addProject = () => {
		setProjectSwitcherOpen(false);
		setProjectDialogName("Untitled Project");
		setProjectDialogError(null);
		setProjectDialog("create");
	};
	const renameCurrentProject = () => {
		setProjectSwitcherOpen(false);
		setProjectDialogName(activeProject.name);
		setProjectDialogError(null);
		setProjectDialog("rename");
	};
	const removeProject = (projectId: string, name: string) => {
		setProjectSwitcherOpen(false);
		setPendingProjectDelete({ id: projectId, name });
	};
	const submitProjectDialog = (value?: string) => {
		const name = value?.trim() ?? "";
		if (projectDialog === "create") {
			if (!createProject(name)) {
				setProjectDialogError("A project with that name already exists.");
				return;
			}
		} else if (projectDialog === "rename") {
			if (!renameProject(activeProject.id, name)) {
				setProjectDialogError("A project with that name already exists.");
				return;
			}
		}
		setProjectDialog(null);
		setProjectDialogError(null);
	};
	const toggleTheme = () => {
		const next = theme === "dark" ? "light" : "dark";
		setTheme(next);
		localStorage.setItem("polyglotmesh.theme", next);
		document.documentElement.dataset.theme = next;
		window.dispatchEvent(new Event(themeChangedEvent));
	};
	return (
		<div className="app-shell">
			<header className="topbar">
				<NavLink to="/" className="brand">
					<span className="brand-mark">
						<VSCodeLogo size={23} />
					</span>
					<span>
						<strong>
							Polyglot<span>Mesh</span>
						</strong>
						<small>RUNTIME STUDIO</small>
					</span>
				</NavLink>
				<div className="top-nav">
					<NavLink to="/" end>
						<TerminalSquare size={15} />
						IDE
					</NavLink>
					<NavLink to="/scripts">
						<Braces size={15} />
						Scripts
					</NavLink>
					<NavLink to="/executions">
						<History size={15} />
						Executions
					</NavLink>
					<NavLink to="/analytics">
						<ChartNoAxesCombined size={15} />
						Analytics
					</NavLink>
					<NavLink to="/settings">
						<Settings2 size={15} />
						Settings
					</NavLink>
				</div>
				<div className="top-actions">
					<button
						className="theme-toggle"
						onClick={toggleTheme}
						aria-label={`Current theme ${theme}. Switch to ${theme === "dark" ? "light" : "dark"} theme`}
						title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
					>
						{theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
						<span>{theme === "dark" ? "Dark" : "Light"}</span>
					</button>
					<div className="profile">
						<span className="avatar">DS</span>
						<span className="profile-copy">
							<b>Dev Studio</b>
							<small>Personal workspace</small>
						</span>
						<ChevronDown size={14} />
					</div>
				</div>
			</header>
			<div className="body-shell">
				<aside className="sidebar">
					<div className="workspace-switch-wrap" ref={projectSwitcherRef}>
						<button
							className="workspace-switch"
							type="button"
							onClick={() => setProjectSwitcherOpen((open) => !open)}
							aria-expanded={projectSwitcherOpen}
							aria-label="Switch project"
						>
							<span className="workspace-icon">
								<PanelsTopLeft size={17} strokeWidth={1.9} />
							</span>
							<span>
								<small>WORKSPACE</small>
								<b>{activeProject.name}</b>
							</span>
							<ChevronDown size={14} />
						</button>
						{projectSwitcherOpen && (
							<div
								className="project-switcher-menu"
								role="menu"
								aria-label="Projects"
							>
								{projects.map((project) => (
									<div className="project-switcher-row" key={project.id}>
										<button
											className="project-switcher-item"
											role="menuitemradio"
											aria-checked={project.id === activeProject.id}
											onClick={() => {
												switchProject(project.id);
												setProjectSwitcherOpen(false);
											}}
										>
											<FolderKanban
												className="project-switcher-item-icon"
												size={15}
												aria-hidden="true"
											/>
											<span className="project-switcher-item-name">
												{project.name}
											</span>
											{project.id === activeProject.id && (
												<span className="project-current-badge">Current</span>
											)}
										</button>
										<button
											className="project-delete-button"
											role="menuitem"
											title={`Delete ${project.name}`}
											aria-label={`Delete ${project.name}`}
											disabled={projects.length <= 1}
											onClick={() => removeProject(project.id, project.name)}
										>
											<Trash2 size={13} />
										</button>
									</div>
								))}
								<div className="project-menu-divider" />
								<button role="menuitem" onClick={addProject}>
									<FolderPlus size={14} /> New project
								</button>
								<button role="menuitem" onClick={renameCurrentProject}>
									<Pencil size={14} /> Rename current project
								</button>
							</div>
						)}
					</div>
					<div className="side-section">
						<span className="section-label">DEVELOP</span>
						{primary.map(({ to, label, icon: Icon }) => (
							<NavLink
								key={to}
								to={to}
								end={to === "/"}
								className={({ isActive }) =>
									`side-link ${isActive ? "active" : ""}`
								}
							>
								<Icon size={17} />
								{label}
							</NavLink>
						))}
					</div>
					<div className="side-section">
						<span className="section-label">INSIGHTS</span>
						<NavLink
							to="/analytics"
							className={({ isActive }) =>
								`side-link ${isActive ? "active" : ""}`
							}
						>
							<ChartNoAxesCombined size={17} />
							Analytics
						</NavLink>
						<NavLink
							to="/settings"
							className={({ isActive }) =>
								`side-link ${isActive ? "active" : ""}`
							}
						>
							<Settings2 size={17} />
							Settings
						</NavLink>
					</div>
					<div className="sidebar-spacer" />
					<RuntimeStatusCard />
					<div className="sidebar-footer">
						<span className="avatar mini">DS</span>
						<span>
							<b>Dev Studio</b>
							<small>Free plan</small>
						</span>
						<Sparkles size={15} />
					</div>
				</aside>
				<main
					className={`content-area ${isWorkspace ? "workspace-content" : "page-content"}`}
				>
					<Outlet />
				</main>
			</div>
			{projectDialog && (
				<AppDialog
					title={projectDialog === "create" ? "New project" : "Rename project"}
					description={
						projectDialog === "create"
							? "Choose a name for your new project."
							: "Enter a new name for this project."
					}
					confirmLabel={
						projectDialog === "create" ? "Create project" : "Save name"
					}
					errorMessage={projectDialogError}
					input={{
						value: projectDialogName,
						onChange: (value) => {
							setProjectDialogName(value);
							setProjectDialogError(null);
						},
						label: "Project name",
					}}
					onConfirm={submitProjectDialog}
					onCancel={() => setProjectDialog(null)}
				/>
			)}
			{pendingProjectDelete && (
				<AppDialog
					title="Delete project?"
					description={`Project “${pendingProjectDelete.name}” and its workspace files will be permanently deleted.`}
					confirmLabel="Delete project"
					cancelLabel="Cancel"
					onConfirm={() => {
						deleteProject(pendingProjectDelete.id);
						setPendingProjectDelete(null);
					}}
					onCancel={() => setPendingProjectDelete(null)}
				/>
			)}
		</div>
	);
}
