export const formatDate = (dateString?: string): string => {
    if (!dateString) {return '-';}
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export const formatPrice = (price?: number): string => {
    if (price === undefined) {return '-';}
    return `₹${price.toFixed(2)}`;
};
