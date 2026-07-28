import Axios from 'axios';
import { useMutation, useQuery } from '@tanstack/react-query';
import { customInstance } from '../../lib/api-client';
import type { Rate } from '../generated/models';

// Silent axios instance — no toast interceptor (used for queries where 404 is a valid "not found" state)
const silentAxios = Axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

/**
 * Fetch today's rate (GET /api/rates/today).
 * Returns null when no rate exists for today (404) — not treated as an error.
 */
export const useTodayRate = () => {
    return useQuery({
        queryKey: ['/api/rates/today'],
        queryFn: async ({ signal }): Promise<{ success: boolean; data: Rate } | null> => {
            try {
                const res = await silentAxios.get<{ success: boolean; data: Rate }>(
                    '/api/rates/today',
                    { signal },
                );
                return res.data;
            } catch (err: unknown) {
                // 404 = no rate today — return null instead of throwing
                if (Axios.isAxiosError(err) && err.response?.status === 404) return null;
                throw err;
            }
        },
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
};

/**
 * Approve a shop order — transitions status Approve → Ordered
 * PATCH /api/orders/:id/approve
 */
export const useApproveOrder = (options?: { onSuccess?: () => void }) => {
    return useMutation({
        mutationFn: (orderId: string) =>
            customInstance<{ success: boolean; data: { orderID: string; orderCode: string; status: string } }>(
                { url: `/api/orders/${orderId}/approve`, method: 'PATCH' },
            ),
        onSuccess: options?.onSuccess,
    });
};

/**
 * Bulk-assign poultry orders to multiple shop orders.
 *
 * A poultry order carries one hen type, so an order spanning several hen types
 * links to one poultry order per type. The first code is primary and supplies
 * the vehicle and driver; an empty array clears every link.
 *
 * PATCH /api/orders/bulk-assign-poultry-order
 */
export const useBulkAssignPoultryOrder = (options?: { onSuccess?: () => void }) => {
    return useMutation({
        mutationFn: (payload: { orderIds: string[]; poultryOrderCodes: string[] }) =>
            customInstance<{ success: boolean; message: string; updatedCount: number }>(
                { url: '/api/orders/bulk-assign-poultry-order', method: 'PATCH', data: payload },
            ),
        onSuccess: options?.onSuccess,
    });
};
