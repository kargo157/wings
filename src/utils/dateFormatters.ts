/**
 * Date formatting utilities for vehicle compliance dates
 */

export interface DateDisplayInfo {
    formattedDate: string;  // DD MMM YYYY format
    daysRemaining: number;
    isExpired: boolean;
    isWarning: boolean;     // true if days < 30 and not expired
    displayText: string;    // For single-line display
}

/**
 * Format a date with remaining days in a specific way
 * DD MMM YYYY on first line
 * remaining days on second line with color indicator
 *
 * @param dateStr - ISO date string
 * @returns Object with formatted date, days remaining, and status flags
 */
export const getDateDisplayInfo = (dateStr?: string | null): DateDisplayInfo => {
    if (!dateStr) {
        return {
            formattedDate: '-',
            daysRemaining: 0,
            isExpired: false,
            isWarning: false,
            displayText: '-',
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Format date as DD MMM YYYY
    const formattedDate = date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

    const isExpired = diffDays < 0;
    const isWarning = !isExpired && diffDays <= 30;

    // Display text for days: show "-X days" for expired, or "X days" for remaining
    const daysText = isExpired ? `${Math.abs(diffDays)} days ago` : `${diffDays} days`;

    return {
        formattedDate,
        daysRemaining: diffDays,
        isExpired,
        isWarning,
        displayText: `${formattedDate}\n(${daysText})`,
    };
};

/**
 * Get color for remaining days
 * Red for expired (≤ 0)
 * Yellow for < 30 days (but > 0)
 * Default for others
 */
export const getDaysColor = (daysRemaining: number, isExpired: boolean): 'error' | 'warning' | 'inherit' => {
    if (isExpired) {
        return 'error';
    }
    if (daysRemaining <= 30 && daysRemaining > 0) {
        return 'warning';
    }
    return 'inherit';
};

/**
 * Format permitByState JSON object for display
 * Shows all state permit dates
 */
export const formatPermitByStateForDisplay = (permitByState?: string | null | Record<string, string>): string => {
    if (!permitByState) {
        return '-';
    }

    try {
        const permitObj = typeof permitByState === 'string' ? JSON.parse(permitByState) : permitByState;

        if (!permitObj || Object.keys(permitObj).length === 0) {
            return '-';
        }

        // Sort by state code and format with days remaining
        const entries = Object.entries(permitObj)
            .sort(([stateA], [stateB]) => stateA.localeCompare(stateB))
            .map(([state, date]) => {
                const dateInfo = getDateDisplayInfo(date as string);
                const statusIcon = dateInfo.isExpired ? '🔴' : dateInfo.isWarning ? '🟡' : '🟢';
                const daysText = dateInfo.isExpired ? `${Math.abs(dateInfo.daysRemaining)} days ago` : `${dateInfo.daysRemaining} days`;
                return `${statusIcon} ${state}: ${dateInfo.formattedDate} (${daysText})`;
            });

        return entries.join('\n');
    } catch {
        return '-';
    }
};
