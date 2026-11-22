import { useEffect } from "react";
import type { FormEvent } from "react";

export function AppDialog({
	title,
	description,
	confirmLabel,
	cancelLabel = "Cancel",
	errorMessage,
	isPending = false,
	input,
	select,
	onConfirm,
	onCancel,
}: {
	title: string;
	description: string;
	confirmLabel: string;
	cancelLabel?: string;
	errorMessage?: string | null;
	isPending?: boolean;
	input?: { value: string; onChange: (value: string) => void; label?: string };
	select?: {
		value: string;
		onChange: (value: string) => void;
		label?: string;
		options: Array<{ value: string; label: string }>;
	};
	onConfirm: (value?: string) => void;
	onCancel: () => void;
}) {
	useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") onCancel();
		};
		document.addEventListener("keydown", closeOnEscape);
		return () => document.removeEventListener("keydown", closeOnEscape);
	}, [onCancel]);
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onConfirm(input?.value);
	};
	return (
		<div
			className="app-dialog-overlay"
			onMouseDown={(event) =>
				event.target === event.currentTarget && onCancel()
			}
		>
			<form
				className="app-dialog"
				role="dialog"
				aria-modal="true"
				aria-labelledby="app-dialog-title"
				onSubmit={submit}
			>
				<div className="app-dialog-copy">
					<h2 id="app-dialog-title">{title}</h2>
					<p>{description}</p>
					{input && (
						<label className="app-dialog-input">
							<span>{input.label ?? "Name"}</span>
							<input
								autoFocus
								maxLength={120}
								value={input.value}
								onChange={(event) => input.onChange(event.target.value)}
							/>
						</label>
					)}
					{select && (
						<label className="app-dialog-input">
							<span>{select.label ?? "Option"}</span>
							<select
								autoFocus={!input}
								value={select.value}
								onChange={(event) => select.onChange(event.target.value)}
							>
								{select.options.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</label>
					)}
					{errorMessage && (
						<p className="app-dialog-error" role="alert">
							{errorMessage}
						</p>
					)}
					<div className="app-dialog-actions">
						<button
							type="button"
							className="secondary-button small-button"
							onClick={onCancel}
							disabled={isPending}
						>
							{cancelLabel}
						</button>
						<button
							type="submit"
							className="primary-link small-button"
							disabled={isPending || (!!input && !input.value.trim())}
						>
							{confirmLabel}
						</button>
					</div>
				</div>
			</form>
		</div>
	);
}
