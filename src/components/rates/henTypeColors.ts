// Shared accent palette for hen type groups across the Rates UI.
// A hen type keeps the same color in the list bands and the form cards.
export const HEN_TYPE_COLORS = [
    '#6366f1', // indigo
    '#14b8a6', // teal
    '#f59e0b', // amber
    '#ec4899', // pink
    '#8b5cf6', // violet
    '#06b6d4', // cyan
];

export const henTypeColor = (index: number): string =>
    HEN_TYPE_COLORS[index % HEN_TYPE_COLORS.length];
