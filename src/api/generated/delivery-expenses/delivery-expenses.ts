/**
 * Manually created API client for Delivery Expenses
 * Following the same pattern as other generated API clients in this project.
 */
import {
    useMutation,
    useQuery,
} from '@tanstack/react-query';
import type {
    MutationFunction,
    QueryClient,
    QueryFunction,
    QueryKey,
    UseMutationOptions,
    UseMutationResult,
    UseQueryOptions,
    UseQueryResult,
    DataTag,
} from '@tanstack/react-query';

import { customInstance } from '../../../lib/api-client';

type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];

// ─── GET ALL ─────────────────────────────────────────────────────────────────

export const getApiDeliveryExpenses = (
    options?: SecondParameter<typeof customInstance>, signal?: AbortSignal
) => {
    return customInstance<{ success: boolean; count: number; data: any[] }>(
        { url: `/api/delivery-expenses`, method: 'GET', signal },
        options
    );
};

export const getGetApiDeliveryExpensesQueryKey = () => [`/api/delivery-expenses`] as const;

export const getGetApiDeliveryExpensesQueryOptions = <TData = Awaited<ReturnType<typeof getApiDeliveryExpenses>>, TError = unknown>(
    options?: { query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getApiDeliveryExpenses>>, TError, TData>>; request?: SecondParameter<typeof customInstance> }
) => {
    const { query: queryOptions, request: requestOptions } = options ?? {};
    const queryKey = queryOptions?.queryKey ?? getGetApiDeliveryExpensesQueryKey();
    const queryFn: QueryFunction<Awaited<ReturnType<typeof getApiDeliveryExpenses>>> = ({ signal }) =>
        getApiDeliveryExpenses(requestOptions, signal);
    return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<Awaited<ReturnType<typeof getApiDeliveryExpenses>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> };
};

export type GetApiDeliveryExpensesQueryResult = NonNullable<Awaited<ReturnType<typeof getApiDeliveryExpenses>>>;
export type GetApiDeliveryExpensesQueryError = unknown;

export function useGetApiDeliveryExpenses<TData = Awaited<ReturnType<typeof getApiDeliveryExpenses>>, TError = unknown>(
    options?: { query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getApiDeliveryExpenses>>, TError, TData>>; request?: SecondParameter<typeof customInstance> },
    queryClient?: QueryClient
): UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {
    const queryOptions = getGetApiDeliveryExpensesQueryOptions(options);
    const query = useQuery(queryOptions, queryClient) as UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };
    query.queryKey = queryOptions.queryKey;
    return query;
}

// ─── POST ─────────────────────────────────────────────────────────────────────

export const postApiDeliveryExpenses = (
    data: any,
    options?: SecondParameter<typeof customInstance>,
    signal?: AbortSignal
) => {
    return customInstance<{ success: boolean; data: any }>(
        { url: `/api/delivery-expenses`, method: 'POST', headers: { 'Content-Type': 'application/json' }, data, signal },
        options
    );
};

export const getPostApiDeliveryExpensesMutationOptions = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof postApiDeliveryExpenses>>, TError, { data: any }, TContext>; request?: SecondParameter<typeof customInstance> }
): UseMutationOptions<Awaited<ReturnType<typeof postApiDeliveryExpenses>>, TError, { data: any }, TContext> => {
    const mutationKey = ['postApiDeliveryExpenses'];
    const { mutation: mutationOptions, request: requestOptions } = options ??
        { mutation: { mutationKey }, request: undefined };
    const mutationFn: MutationFunction<Awaited<ReturnType<typeof postApiDeliveryExpenses>>, { data: any }> = (props) => {
        const { data } = props ?? {};
        return postApiDeliveryExpenses(data, requestOptions);
    };
    return { mutationFn, ...mutationOptions };
};

export const usePostApiDeliveryExpenses = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof postApiDeliveryExpenses>>, TError, { data: any }, TContext>; request?: SecondParameter<typeof customInstance> },
    queryClient?: QueryClient
): UseMutationResult<Awaited<ReturnType<typeof postApiDeliveryExpenses>>, TError, { data: any }, TContext> => {
    const mutationOptions = getPostApiDeliveryExpensesMutationOptions(options);
    return useMutation(mutationOptions, queryClient);
};

// ─── PUT ──────────────────────────────────────────────────────────────────────

export const putApiDeliveryExpensesId = (
    id: string,
    data: any,
    options?: SecondParameter<typeof customInstance>
) => {
    return customInstance<{ success: boolean; data: any }>(
        { url: `/api/delivery-expenses/${id}`, method: 'PUT', headers: { 'Content-Type': 'application/json' }, data },
        options
    );
};

export const getPutApiDeliveryExpensesIdMutationOptions = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof putApiDeliveryExpensesId>>, TError, { id: string; data: any }, TContext>; request?: SecondParameter<typeof customInstance> }
): UseMutationOptions<Awaited<ReturnType<typeof putApiDeliveryExpensesId>>, TError, { id: string; data: any }, TContext> => {
    const mutationKey = ['putApiDeliveryExpensesId'];
    const { mutation: mutationOptions, request: requestOptions } = options ??
        { mutation: { mutationKey }, request: undefined };
    const mutationFn: MutationFunction<Awaited<ReturnType<typeof putApiDeliveryExpensesId>>, { id: string; data: any }> = (props) => {
        const { id, data } = props ?? {};
        return putApiDeliveryExpensesId(id, data, requestOptions);
    };
    return { mutationFn, ...mutationOptions };
};

export const usePutApiDeliveryExpensesId = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof putApiDeliveryExpensesId>>, TError, { id: string; data: any }, TContext>; request?: SecondParameter<typeof customInstance> },
    queryClient?: QueryClient
): UseMutationResult<Awaited<ReturnType<typeof putApiDeliveryExpensesId>>, TError, { id: string; data: any }, TContext> => {
    const mutationOptions = getPutApiDeliveryExpensesIdMutationOptions(options);
    return useMutation(mutationOptions, queryClient);
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteApiDeliveryExpensesId = (
    id: string,
    options?: SecondParameter<typeof customInstance>
) => {
    return customInstance<void>(
        { url: `/api/delivery-expenses/${id}`, method: 'DELETE' },
        options
    );
};

export const getDeleteApiDeliveryExpensesIdMutationOptions = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteApiDeliveryExpensesId>>, TError, { id: string }, TContext>; request?: SecondParameter<typeof customInstance> }
): UseMutationOptions<Awaited<ReturnType<typeof deleteApiDeliveryExpensesId>>, TError, { id: string }, TContext> => {
    const mutationKey = ['deleteApiDeliveryExpensesId'];
    const { mutation: mutationOptions, request: requestOptions } = options ??
        { mutation: { mutationKey }, request: undefined };
    const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteApiDeliveryExpensesId>>, { id: string }> = (props) => {
        const { id } = props ?? {};
        return deleteApiDeliveryExpensesId(id, requestOptions);
    };
    return { mutationFn, ...mutationOptions };
};

export const useDeleteApiDeliveryExpensesId = <TError = unknown, TContext = unknown>(
    options?: { mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteApiDeliveryExpensesId>>, TError, { id: string }, TContext>; request?: SecondParameter<typeof customInstance> },
    queryClient?: QueryClient
): UseMutationResult<Awaited<ReturnType<typeof deleteApiDeliveryExpensesId>>, TError, { id: string }, TContext> => {
    const mutationOptions = getDeleteApiDeliveryExpensesIdMutationOptions(options);
    return useMutation(mutationOptions, queryClient);
};
