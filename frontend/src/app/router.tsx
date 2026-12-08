import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { WorkspacePage } from "../features/ide/pages/WorkspacePage";
import { ScriptsPage } from "../features/scripts/pages/ScriptsPage";
import { ExecutionsPage } from "../features/executions/pages/ExecutionsPage";
import { AnalyticsPage } from "../features/analytics/pages/AnalyticsPage";
import { SettingsPage } from "../features/settings/pages/SettingsPage";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <AppLayout />,
		children: [
			{ index: true, element: <WorkspacePage /> },
			{ path: "scripts", element: <ScriptsPage /> },
			{ path: "executions", element: <ExecutionsPage /> },
			{ path: "analytics", element: <AnalyticsPage /> },
			{ path: "settings", element: <SettingsPage /> },
		],
	},
]);
