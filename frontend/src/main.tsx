import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "./index.css";
import faviconUrl from "../Assets/favicon.png";

// Update favicon
const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

if (faviconLink) {
  faviconLink.href = faviconUrl;
}

// Render React application
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);