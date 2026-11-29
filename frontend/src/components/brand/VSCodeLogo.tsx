import logoUrl from "../../../Assets/Logo.png";

export function VSCodeLogo({ size = 30 }: { size?: number }) {
	return (
		<img src={logoUrl} width={size} height={size} alt="" aria-hidden="true" />
	);
}
