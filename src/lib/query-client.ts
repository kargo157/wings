import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 30, // 30 seconds — keeps data fresh for operational views
            gcTime: 1000 * 60 * 10, // 10 minutes
            retry: 1,
            refetchOnWindowFocus: true,  // re-fetch when user returns to the tab
            refetchOnReconnect: true,
        },
        mutations: {
            retry: 0,
            onError: (error) => {
                console.error('Mutation error:', error);
                // You can add global error handling here (e.g., toast notifications)
            },
        },
    },
});
