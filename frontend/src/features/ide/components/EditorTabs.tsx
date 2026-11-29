import { FileCode2, Plus, X } from "lucide-react";
import type { EditorFile } from "../types/editor";

export function EditorTabs({
	files,
	active,
	onSelect,
	onClose,
	onAdd,
}: {
	files: EditorFile[];
	active: string;
	onSelect: (name: string) => void;
	onClose: (name: string) => void;
	onAdd: () => void;
}) {
	return (
		<div className="editor-tabs">
			<div
				className="editor-tab-strip"
				aria-label="Open file tabs"
				tabIndex={0}
				onWheel={(event) => {
					const tabs = event.currentTarget;
					if (
						tabs.scrollWidth > tabs.clientWidth &&
						Math.abs(event.deltaY) > Math.abs(event.deltaX)
					) {
						tabs.scrollLeft += event.deltaY;
						event.preventDefault();
					}
				}}
			>
				{files.map((file) => (
					<button
						key={file.name}
						className={`editor-tab ${active === file.name ? "selected" : ""}`}
						onClick={() => onSelect(file.name)}
					>
						<FileCode2 size={14} className={`file-icon ${file.language}`} />
						<span>{file.name}</span>
						{file.dirty && <i className="dirty-dot" />}
						<span
							className="tab-close"
							onClick={(event) => {
								event.stopPropagation();
								onClose(file.name);
							}}
						>
							<X size={12} />
						</span>
					</button>
				))}
			</div>
			<button className="add-tab" aria-label="Add editor tab" onClick={onAdd}>
				<Plus size={15} />
			</button>
			<span className="branch-label">
				main <span>·</span> synced
			</span>
		</div>
	);
}
