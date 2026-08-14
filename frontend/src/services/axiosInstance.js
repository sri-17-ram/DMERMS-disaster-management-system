import axios from 'axios';
import { getFromCache } from './db';

const API = process.env.REACT_APP_API_URL || '/api/v1';

let accessToken = null;

export const setAccessToken = (token) => { accessToken = token; };
export const getAccessToken = () => accessToken;

const axiosInstance = axios.create({
    baseURL: API,
    withCredentials: true,
    timeout: 120000
});

axiosInstance.interceptors.request.use(config => {
    if (accessToken) {
        if (config.headers?.set) {
            config.headers.set('Authorization', `Bearer ${accessToken}`);
        } else {
            config.headers['Authorization'] = `Bearer ${accessToken}`;
        }
    }
    if (config.data instanceof FormData) {
        if (config.headers?.delete) {
            config.headers.delete('Content-Type');
            config.headers.delete('content-type');
        }
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
    }
    return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
    failedQueue.forEach(p => error ? p.reject(error) : p.resolve());
    failedQueue = [];
};

axiosInstance.interceptors.response.use(
    response => {
        // Automatically unpack the new ApiResponse<T> envelope from the backend
        if (
            response.data && 
            !(response.data instanceof Blob) && 
            typeof response.data === 'object' && 
            !Array.isArray(response.data) &&
            response.data.success !== undefined && 
            'data' in response.data
        ) {
            response.data = response.data.data !== null && response.data.data !== undefined ? response.data.data : [];
        }
        return response;
    },
    async error => {
        const original = error.config;
        if (
            error.response?.status === 401 &&
            !original._retry &&
            !original.url?.includes('/auth/')
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(() => axiosInstance(original));
            }
            original._retry = true;
            isRefreshing = true;
            try {
                const res = await axios.post(`${API}/auth/refresh`, {}, { withCredentials: true });
                const payload = res.data?.data || res.data;
                if (payload?.accessToken) {
                    setAccessToken(payload.accessToken);
                    processQueue(null);
                    original.headers['Authorization'] = `Bearer ${payload.accessToken}`;
                    return axiosInstance(original);
                } else {
                    throw new Error("Missing access token in refresh response");
                }
            } catch (err) {
                processQueue(err);
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }
        
        // Offline mode interceptor
        if (!navigator.onLine && original.method === 'get') {
            const url = original.url;
            let cacheStore = null;
            let cacheKey = null;

            if (url.includes('/disasters')) cacheStore = 'disasters';
            else if (url.includes('/sos')) cacheStore = 'sos';
            else if (url.includes('/damage-assessment')) cacheStore = 'damage_assessments';
            else if (url.includes('/resources')) cacheStore = 'resources';
            else if (url.includes('/dashboard/stats')) { cacheStore = 'dashboard'; cacheKey = 'stats'; }

            if (cacheStore) {
                try {
                    const data = await getFromCache(cacheStore, cacheKey);
                    return Promise.resolve({ data, status: 200, statusText: 'OK', config: original, headers: {} });
                } catch (e) {
                    console.error('Failed to load from cache', e);
                }
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
