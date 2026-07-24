import {
  getGetApiOrdersEstimationTodayQueryKey,
  useGetApiOrdersEstimationToday,
} from '../generated/orders/orders';

export const useShopOrderEstimation = () =>
  useGetApiOrdersEstimationToday({
    query: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
  });

export const getEstimationQueryKey = () =>
  getGetApiOrdersEstimationTodayQueryKey();
