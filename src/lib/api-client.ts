import Axios, { type AxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

export const AXIOS_INSTANCE = Axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor for logging or auth tokens
AXIOS_INSTANCE.interceptors.request.use(
    (config) =>
        // You can add auth tokens here if needed
        // config.headers.Authorization = `Bearer ${token}`;
        config
    ,
    (error) => Promise.reject(error),
);

// Add response interceptor for error handling
AXIOS_INSTANCE.interceptors.response.use(
    (response) => response,
    (error) => {
        // Do not log cancelled requests
        if (Axios.isCancel(error)) {
            return Promise.reject(error);
        }

        let message = 'An unexpected error occurred';

        // Handle common errors
        if (error.response) {
            // Server responded with error status
            message = error.response.data?.message || `Error ${error.response.status}: ${error.response.statusText}`;
            console.error('API Error:', error.response.data);
        } else if (error.request) {
            // Request was made but no response
            message = 'Unable to connect to the server. Please check your internet connection.';
            console.error('Network Error:', error.message);
        } else {
            // Something else happened
            message = error.message;
            console.error('Error:', error.message);
        }

        toast.error(message, {
            id: 'api-error', // Prevent duplicate toasts
            duration: 4000,
        });

        return Promise.reject(error);
    },
);

// Custom instance for Orval
export const customInstance = <T>(
    config: AxiosRequestConfig,
    options?: AxiosRequestConfig,
): Promise<T> => {
    const source = Axios.CancelToken.source();
    const promise = AXIOS_INSTANCE({
        ...config,
        ...options,
        cancelToken: source.token,
    }).then(({ data }) => data);

    // @ts-expect-error - Adding cancel method to promise for Orval
    promise.cancel = () => {
        source.cancel('Query was cancelled');
    };

    return promise;
};

export default customInstance;
