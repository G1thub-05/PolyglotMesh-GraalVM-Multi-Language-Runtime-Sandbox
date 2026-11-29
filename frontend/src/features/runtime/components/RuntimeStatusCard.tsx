import { useQuery } from "@tanstack/react-query";
import { Activity, CircleDashed, Cpu, ShieldCheck } from "lucide-react";
import { getRuntime } from "../runtimeApi";

export function RuntimeStatusCard() {
	const { data, isLoading, isError } = useQuery({
		queryKey: ["runtime"],
		queryFn: getRuntime,
	});
	return (
		<section className="runtime-card">
			<div className="runtime-card-head">
				<span className="runtime-orb">
					<Activity size={15} />
				</span>
				<span>
					<b>GraalVM Runtime</b>
					<small>
						{isLoading
							? "Connecting…"
							: isError
								? "API unavailable"
								: "Runtime status"}
					</small>
				</span>
				<i className={isError ? "dot red" : "dot green"} />
			</div>
			<div className="runtime-languages">
				<div>
					<span>
						<span className="lang-dot py">Py</span>Python
					</span>
					<b>{data?.languages.find((x) => x.id === "python")?.status ?? "—"}</b>
				</div>
				<div>
					<span>
						<span className="lang-dot js">JS</span>JavaScript
					</span>
					<b>
						{data?.languages.find((x) => x.id === "javascript")?.status ?? "—"}
					</b>
				</div>
				<div>
					<span>
						<span className="lang-dot ruby">Rb</span>Ruby
					</span>
					<b>{data?.languages.find((x) => x.id === "ruby")?.status ?? "—"}</b>
				</div>
				<div>
					<span>
						<span className="lang-dot java">J</span>Java
					</span>
					<b>{data?.languages.find((x) => x.id === "java")?.status ?? "—"}</b>
				</div>
			</div>
			<div className="runtime-secure">
				<ShieldCheck size={13} />
				<span>
					{data?.sandboxMode?.split("(")[0] ?? "Sandbox status unavailable"}
				</span>
			</div>
			<div className="runtime-foot">
				<Cpu size={12} />
				<span>
					{data?.graalVmVersion
						? `GraalVM ${data.graalVmVersion}`
						: "Version unavailable"}
				</span>
				<CircleDashed size={12} />
			</div>
		</section>
	);
}
