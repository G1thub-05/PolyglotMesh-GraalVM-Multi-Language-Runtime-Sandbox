import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { ToastProvider } from "../../components/toast/ToastProvider";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: { retry: 1, staleTime: 15000, refetchOnWindowFocus: false },
	},
});
export function AppProviders({ children }: PropsWithChildren) {
	return (
		<QueryClientProvider client={queryClient}>
			<ToastProvider>{children}</ToastProvider>
		</QueryClientProvider>
	);
}
