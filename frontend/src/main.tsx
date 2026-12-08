import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import { AppProviders } from "./app/providers/AppProviders";
import faviconUrl from "../Assets/favicon.png";
import "./styles/global.css";

const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (faviconLink) faviconLink.href = faviconUrl;

ReactDOM.createRoot(document.getElementById("root")!).render(
	<React.StrictMode>
		<AppProviders>
			<App />
		</AppProviders>
	</React.StrictMode>,
);
