import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import type { CSSProperties, PropsWithChildren } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";
type ToastItem = {
	id: number;
	kind: ToastKind;
	title: string;
	message?: string;
	icon?: LucideIcon;
};
type ToastContextValue = {
	showToast: (
		kind: ToastKind,
		title: string,
		message?: string,
		icon?: LucideIcon,
	) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
	const [items, setItems] = useState<ToastItem[]>([]);
	const timers = useRef(new Map<number, number>());
	const dismiss = useCallback((id: number) => {
		const timer = timers.current.get(id);
		if (timer !== undefined) window.clearTimeout(timer);
		timers.current.delete(id);
		setItems((current) => current.filter((item) => item.id !== id));
	}, []);
	const showToast = useCallback(
		(kind: ToastKind, title: string, message?: string, icon?: LucideIcon) => {
			const id = Date.now() + Math.random();
			setItems((current) =>
				[{ id, kind, title, message, icon }, ...current].slice(0, 4),
			);
			const timer = window.setTimeout(() => dismiss(id), 4200);
			timers.current.set(id, timer);
		},
		[dismiss],
	);
	useEffect(
		() => () => {
			for (const timer of timers.current.values()) window.clearTimeout(timer);
			timers.current.clear();
		},
		[],
	);
	return (
		<ToastContext.Provider value={{ showToast }}>
			{children}
			<div
				className="toast-viewport"
				aria-live="polite"
				aria-relevant="additions removals"
			>
				{items.map((item, index) => {
					const Icon =
						item.icon ??
						(item.kind === "success"
							? CheckCircle2
							: item.kind === "error"
								? AlertCircle
								: Info);
					return (
						<div
							className={`app-toast ${item.kind}`}
							key={item.id}
							style={{ "--toast-index": index } as CSSProperties}
							role={item.kind === "error" ? "alert" : "status"}
						>
							<span className="app-toast-icon">
								<Icon size={17} />
							</span>
							<span className="app-toast-copy">
								<strong>{item.title}</strong>
								{item.message && <small>{item.message}</small>}
							</span>
							<button
								className="app-toast-close"
								aria-label="Dismiss notification"
								onClick={() => dismiss(item.id)}
							>
								<X size={14} />
							</button>
						</div>
					);
				})}
			</div>
		</ToastContext.Provider>
	);
}

export function useToast() {
	const context = useContext(ToastContext);
	if (!context) throw new Error("useToast must be used within ToastProvider.");
	return context.showToast;
}
