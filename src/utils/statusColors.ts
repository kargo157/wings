/**
 * Status color mapping utilities for consistent chip colors
 */

export type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

export const getDeliveryStatusColor = (status: string | null | undefined): ChipColor => {
    if (!status) {return 'default';}

    const colors: Record<string, ChipColor> = {
        'Planned': 'info',
        'Out For Delivery': 'warning',
        'Completed': 'success',
        'Cancelled': 'error',
    };

    return colors[status] || 'default';
};

export const getPoultryOrderStatusColor = (status: string | null | undefined): ChipColor => {
    if (!status) {return 'default';}

    const colors: Record<string, ChipColor> = {
        'Created': 'default',
        'Scheduled': 'info',
        'In Transit': 'warning',
        'Delivered': 'success',
        'Settled': 'success',
        'Cancelled': 'error',
    };

    return colors[status] || 'default';
};

export const getShopOrderStatusColor = (status: string | null | undefined): ChipColor => {
    if (!status) {return 'default';}

    const colors: Record<string, ChipColor> = {
        'Ordered': 'info',
        'Out For Delivery': 'warning',
        'Delivered': 'success',
        'Cancelled': 'error',
    };

    return colors[status] || 'default';
};

export const getLineItemStatusColor = (status: string | null | undefined): ChipColor => {
    if (!status) {return 'default';}

    const colors: Record<string, ChipColor> = {
        'Pending': 'default',
        'In Transit': 'warning',
        'Delivered': 'success',
        'Returned': 'error',
    };

    return colors[status] || 'default';
};
