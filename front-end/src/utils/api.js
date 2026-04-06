import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const api = axios.create({
    baseURL: `${API_BASE_URL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => {
        const apiData = response.data;
        if (apiData && apiData.success) {
            return apiData.result;
        }

        const error = new Error(apiData?.message || "API response indicates failure");
        error.code = apiData?.code;
        error.errorDetail = apiData?.errorDetail;
        return Promise.reject(error);
    },
    (error) => {
        if (error.response && error.response.data) {
            const apiData = error.response.data;
            const err = new Error(apiData.message || error.message);
            err.code = apiData.code;
            err.errorDetail = apiData.errorDetail;
            return Promise.reject(err);
        }
        return Promise.reject(error);
    }
);

export default api;
