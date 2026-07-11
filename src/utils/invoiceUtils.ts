import { format } from 'date-fns';
import type { ShopOrderWithRelations, Shop, CollectionRecord } from '../api/generated/models';
import { formatInr, printDocument, shareOnWhatsApp } from './exportUtils';
import html2pdf from 'html2pdf.js';

/** Print a customer invoice for a shop order. */
export function printOrderInvoice(order: ShopOrderWithRelations, shop?: Shop): void {
    const details = order.orderDetails ?? [];
    const detailRows = details.length > 0
        ? details.map((d, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${d.henType ?? '-'}</td>
                <td class="num">${d.birdCount ?? '-'}</td>
                <td class="num">${d.weightKg ?? '-'}</td>
            </tr>`).join('')
        : `<tr><td colspan="4" style="text-align:center;color:#888">No line items</td></tr>`;

    printDocument(`Invoice ${order.orderCode ?? ''}`, `
        <div class="header">
            <div>
                <h1>WINGS — Invoice</h1>
                <div class="muted">Invoice no: <strong>${order.orderCode ?? '-'}</strong></div>
                <div class="muted">Date: ${order.orderDate ? format(new Date(order.orderDate), 'dd MMM yyyy') : '-'}</div>
            </div>
            <div style="text-align:right">
                <strong>${order.shopName ?? ''}</strong><br/>
                <span class="muted">${order.shopCode ?? ''}${shop?.owner ? ` · ${shop.owner}` : ''}</span><br/>
                <span class="muted">${[shop?.city, shop?.state].filter(Boolean).join(', ')}</span>
            </div>
        </div>
        <table>
            <thead>
                <tr><th>#</th><th>Hen Type</th><th class="num">Birds</th><th class="num">Weight (kg)</th></tr>
            </thead>
            <tbody>${detailRows}</tbody>
        </table>
        <table>
            <tbody>
                <tr class="total">
                    <td>Total Amount</td>
                    <td class="num" style="width:160px">${formatInr(order.amount)}</td>
                </tr>
            </tbody>
        </table>
        <div class="footer">
            <span>Status: ${order.status ?? '-'}${order.assignedVehicleNo ? ` · Vehicle: ${order.assignedVehicleNo}` : ''}</span>
            <span>WINGS Poultry Logistics</span>
        </div>
    `);
}

/** Share a shop order summary on WhatsApp (uses the shop phone when known). */
export function shareOrderOnWhatsApp(order: ShopOrderWithRelations, shop?: Shop): void {
    const details = (order.orderDetails ?? [])
        .map((d) => `• ${d.henType}: ${d.birdCount ? `${d.birdCount} birds` : `${d.weightKg} kg`}`)
        .join('\n');

    const text = [
        `*WINGS — Order ${order.orderCode ?? ''}*`,
        `Shop: ${order.shopName ?? ''} (${order.shopCode ?? ''})`,
        `Date: ${order.orderDate ? format(new Date(order.orderDate), 'dd MMM yyyy') : '-'}`,
        details ? `\n${details}` : '',
        ``,
        `*Amount: ${formatInr(order.amount)}*`,
        `Status: ${order.status ?? '-'}`,
    ].filter((l) => l !== '').join('\n');

    shareOnWhatsApp(text, shop?.phone);
}

/** Name + role of the agent who collected a payment, e.g. "Ravi Kumar (collection)". */
function getCollectorName(collection: CollectionRecord): string {
    const agent = (collection as any).collectedBy;
    if (!agent) { return '-'; }
    const name = `${agent.firstName ?? ''} ${agent.lastName ?? ''}`.trim();
    if (!name) { return '-'; }
    return agent.role ? `${name} (${agent.role})` : name;
}

/** Print a payment receipt for a collection record. */
export function printCollectionReceipt(
    collection: CollectionRecord,
    shopName: string,
    shopPhone?: string | null,
): void {
    void shopPhone;
    printDocument(`Receipt ${collection.billNumber ?? ''}`, `
        <div class="header">
            <div>
                <h1>WINGS — Payment Receipt</h1>
                <div class="muted">${collection.billNumber ? `Ref: ${collection.billNumber}` : ''}</div>
            </div>
            <div style="text-align:right">
                <strong>${shopName}</strong><br/>
                <span class="muted">${collection.collectedAt ? format(new Date(collection.collectedAt), 'dd MMM yyyy, hh:mm a') : ''}</span>
            </div>
        </div>
        <table>
            <tbody>
                <tr><td>Amount received</td><td class="num" style="width:180px"><strong>${formatInr(collection.amountCollected)}</strong></td></tr>
                <tr><td>Payment mode</td><td class="num">${collection.paymentMode ?? '-'}</td></tr>
                <tr><td>Received via</td><td class="num">${collection.source === 'Vehicle' ? 'Driver (on delivery)' : 'Shop (direct)'}</td></tr>
                <tr><td>Collected by</td><td class="num">${getCollectorName(collection)}</td></tr>
                <tr><td>Status</td><td class="num">${collection.status ?? '-'}</td></tr>
                ${collection.notes ? `<tr><td>Notes</td><td class="num">${collection.notes}</td></tr>` : ''}
            </tbody>
        </table>
        <div class="footer">
            <span>Thank you for your payment.</span>
            <span>WINGS Poultry Logistics</span>
        </div>
    `);
}

/** Share a payment receipt summary on WhatsApp. */
export function shareReceiptOnWhatsApp(
    collection: CollectionRecord,
    shopName: string,
    shopPhone?: string | null,
): void {
    const text = [
        `*WINGS — Payment Receipt*`,
        `Shop: ${shopName}`,
        `Date: ${collection.collectedAt ? format(new Date(collection.collectedAt), 'dd MMM yyyy') : '-'}`,
        ``,
        `*Amount received: ${formatInr(collection.amountCollected)}*`,
        `Mode: ${collection.paymentMode ?? '-'}`,
        `Collected by: ${getCollectorName(collection)}`,
        collection.billNumber ? `Ref: ${collection.billNumber}` : '',
        ``,
        `Thank you for your payment!`,
    ].filter((l) => l !== '').join('\n');

    shareOnWhatsApp(text, shopPhone);
}

/** Download payment receipt as PDF. */
export function downloadCollectionReceiptPdf(
    collection: CollectionRecord,
    shopName: string,
): void {
    const receiptHtml = `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; max-width: 400px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="margin: 0; font-size: 18px; font-weight: bold;">WINGS — Payment Receipt</h1>
                ${collection.billNumber ? `<div style="color: #999; font-size: 12px; margin-top: 4px;">Ref: ${collection.billNumber}</div>` : ''}
            </div>

            <div style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #ddd;">
                <div style="font-weight: bold; font-size: 14px;">${shopName}</div>
                <div style="font-size: 12px; color: #999; margin-top: 4px;">
                    ${collection.collectedAt ? format(new Date(collection.collectedAt), 'dd MMM yyyy, hh:mm a') : ''}
                </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 8px 0; color: #666;">Amount received</td>
                    <td style="padding: 8px 0; text-align: right; font-weight: bold;">${formatInr(collection.amountCollected)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 8px 0; color: #666;">Payment mode</td>
                    <td style="padding: 8px 0; text-align: right;">${collection.paymentMode ?? '-'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 8px 0; color: #666;">Received via</td>
                    <td style="padding: 8px 0; text-align: right;">${collection.source === 'Vehicle' ? 'Driver (on delivery)' : 'Shop (direct)'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 8px 0; color: #666;">Collected by</td>
                    <td style="padding: 8px 0; text-align: right;">${getCollectorName(collection)}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #666;">Status</td>
                    <td style="padding: 8px 0; text-align: right;">${collection.status ?? '-'}</td>
                </tr>
            </table>

            <div style="text-align: center; color: #999; font-size: 12px;">
                <div>Thank you for your payment.</div>
                <div style="margin-top: 4px;">WINGS Poultry Logistics</div>
            </div>
        </div>
    `;

    const element = document.createElement('div');
    element.innerHTML = receiptHtml;

    const filename = `Receipt_${shopName.replace(/\s+/g, '_')}_${format(new Date(collection.collectedAt ?? new Date()), 'yyyy-MM-dd')}.pdf`;

    const opt = {
        margin: 10,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
    };

    html2pdf().set(opt).from(element).save();
}
