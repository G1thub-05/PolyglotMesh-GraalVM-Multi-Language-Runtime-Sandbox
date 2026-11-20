import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import faviconUrl from "../Assets/favicon.png";


const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (faviconLink) faviconLink.href = faviconUrl;

ReactDOM.createRoot(document.getElementById("root")!).render(
	<React.StrictMode>
			<App />
	</React.StrictMode>,
);

