import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const http = axios.create({ baseURL: `${API_URL}/api`, withCredentials: true });

export const errMsg = (e) => e.response?.data?.message || e.message || "Something went wrong";

export default http;
