/** Column spec for CSV export: key into the row object + header label. */
export type CsvColumn<T> = {
    key: keyof T & string;
    label: string;
};

const escapeCsvCell = (value: unknown): string => {
    if (value === null || value === undefined) {return '';}
    const str = String(value);
    if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/** Download rows as a CSV file. */
export function exportToCsv<T extends object>(
    filename: string,
    rows: T[],
    columns: CsvColumn<T>[],
): void {
    const header = columns.map((c) => escapeCsvCell(c.label)).join(',');
    const body = rows.map((row) =>
        columns.map((c) => escapeCsvCell((row as Record<string, unknown>)[c.key])).join(','),
    );
    const csv = [header, ...body].join('\n');

    // UTF-8 BOM so Excel opens the file with the rupee symbol intact
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Open a print window with the given HTML body and trigger the print
 * dialog. Used for invoices, receipts and ledger statements.
 */
export function printDocument(title: string, bodyHtml: string): void {
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) {return;}

    win.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a1a; margin: 24px; font-size: 14px; }
    h1 { font-size: 20px; margin: 0 0 2px; }
    h2 { font-size: 15px; margin: 16px 0 8px; }
    .muted { color: #666; font-size: 12px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1a1a1a; padding-bottom: 12px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 16px; }
    th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
    th { background: #f2f2f2; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; }
    td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
    tr.total td { font-weight: 700; background: #fafafa; }
    .footer { margin-top: 24px; font-size: 12px; color: #666; display: flex; justify-content: space-between; }
    @media print { body { margin: 8px; } }
</style>
</head>
<body>${bodyHtml}</body>
</html>`);
    win.document.close();
    win.focus();
    // Give the window a beat to render before printing
    setTimeout(() => { win.print(); }, 250);
}

/** Format a number as Indian rupees for documents. */
export const formatInr = (n: number | string | null | undefined): string => {
    const num = typeof n === 'string' ? parseFloat(n) : (n ?? 0);
    return `₹${(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Open WhatsApp share with prefilled text. If a phone number is given the
 * chat opens directly with that number (digits only, country code assumed
 * +91 when 10 digits).
 */
export function shareOnWhatsApp(text: string, phone?: string | null): void {
    let url: string;
    if (phone) {
        let digits = phone.replace(/\D/g, '');
        if (digits.length === 10) {digits = `91${digits}`;}
        url = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
    } else {
        url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    }
    window.open(url, '_blank', 'noopener');
}
