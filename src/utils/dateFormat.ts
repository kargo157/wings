/**
 * Date formatting utilities
 */

export const formatDateTime = (dateString: string | null | undefined): string => {
    if (!dateString) {return '-';}
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) {return '-';}
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export const formatTime = (dateString: string | null | undefined): string => {
    if (!dateString) {return '-';}
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const formatDateShort = (dateString: string | null | undefined): string => {
    if (!dateString) {return '-';}
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
};
