import axios from "axios";

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1",
	timeout: 60000,
	headers: { "Content-Type": "application/json" },
});
api.interceptors.response.use(
	(response) => response,
	(error) => {
		const message =
			error.response?.data?.message ??
			error.message ??
			"The API could not be reached.";
		return Promise.reject(new Error(message));
	},
);
