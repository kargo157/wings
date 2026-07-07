import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import DownloadIcon from '@mui/icons-material/Download';
import { format } from 'date-fns';

import { useGetApiShopsIdLedger } from '../../api/generated/shops/shops';
import { exportToCsv, formatInr, printDocument, shareOnWhatsApp } from '../../utils/exportUtils';

type Props = {
    shopId: number | null;
    open: boolean;
    onClose: () => void;
};

export default function ShopLedgerDialog({ shopId, open, onClose }: Props) {
    const { data, isLoading } = useGetApiShopsIdLedger(shopId ?? 0, undefined, {
        query: { enabled: open && shopId !== null },
    });

    const ledger = data?.data;
    const entries = ledger?.entries ?? [];

    const handlePrint = () => {
        if (!ledger) {return;}
        const rows = entries.map((e) => `
            <tr>
                <td>${e.date ? format(new Date(e.date), 'dd MMM yyyy') : '-'}</td>
                <td>${e.description ?? ''}</td>
                <td class="num">${e.debit ? formatInr(e.debit) : '-'}</td>
                <td class="num">${e.credit ? formatInr(e.credit) : '-'}</td>
                <td class="num">${formatInr(e.balance)}</td>
            </tr>`).join('');

        printDocument(`Statement - ${ledger.shop?.name}`, `
            <div class="header">
                <div>
                    <h1>WINGS — Account Statement</h1>
                    <div class="muted">Generated ${format(new Date(), 'dd MMM yyyy, hh:mm a')}</div>
                </div>
                <div style="text-align:right">
                    <strong>${ledger.shop?.name ?? ''}</strong><br/>
                    <span class="muted">${ledger.shop?.code ?? ''}${ledger.shop?.owner ? ` · ${ledger.shop.owner}` : ''}</span>
                </div>
            </div>
            <table>
                <thead>
                    <tr><th>Date</th><th>Particulars</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th></tr>
                </thead>
                <tbody>
                    <tr><td colspan="4"><em>Opening balance</em></td><td class="num">${formatInr(ledger.openingBalance)}</td></tr>
                    ${rows}
                    <tr class="total"><td colspan="2">Totals</td><td class="num">${formatInr(ledger.totalDebits)}</td><td class="num">${formatInr(ledger.totalCredits)}</td><td class="num">${formatInr(ledger.closingBalance)}</td></tr>
                </tbody>
            </table>
            <div class="footer"><span>Balance due: <strong>${formatInr(ledger.closingBalance)}</strong></span><span>WINGS Poultry Logistics</span></div>
        `);
    };

    const handleWhatsApp = () => {
        if (!ledger) {return;}
        const text = [
            `*WINGS — Account Statement*`,
            `Shop: ${ledger.shop?.name} (${ledger.shop?.code})`,
            `Date: ${format(new Date(), 'dd MMM yyyy')}`,
            ``,
            `Total billed: ${formatInr(ledger.totalDebits)}`,
            `Total paid: ${formatInr(ledger.totalCredits)}`,
            `*Balance due: ${formatInr(ledger.closingBalance)}*`,
        ].join('\n');
        shareOnWhatsApp(text, ledger.shop?.phone);
    };

    const handleCsv = () => {
        if (!ledger) {return;}
        exportToCsv(
            `ledger-${ledger.shop?.code ?? shopId}`,
            entries.map((e) => ({
                date: e.date ? format(new Date(e.date), 'yyyy-MM-dd') : '',
                description: e.description ?? '',
                debit: e.debit ?? 0,
                credit: e.credit ?? 0,
                balance: e.balance ?? 0,
            })),
            [
                { key: 'date', label: 'Date' },
                { key: 'description', label: 'Particulars' },
                { key: 'debit', label: 'Debit' },
                { key: 'credit', label: 'Credit' },
                { key: 'balance', label: 'Balance' },
            ],
        );
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>
                <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <span>Ledger — {ledger?.shop?.name ?? '…'}</span>
                    {ledger && (
                        <Chip
                            label={`Due: ${formatInr(ledger.closingBalance)}`}
                            color={(ledger.closingBalance ?? 0) > 0 ? 'warning' : 'success'}
                            sx={{ fontWeight: 700 }}
                        />
                    )}
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                {isLoading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
                )}
                {ledger && (
                    <>
                        <Stack direction='row' spacing={3} sx={{ mb: 2 }}>
                            <Typography variant='body2'>Opening: <strong>{formatInr(ledger.openingBalance)}</strong></Typography>
                            <Typography variant='body2'>Billed: <strong>{formatInr(ledger.totalDebits)}</strong></Typography>
                            <Typography variant='body2' color='success.main'>Paid: <strong>{formatInr(ledger.totalCredits)}</strong></Typography>
                        </Stack>
                        <Table size='small'>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Particulars</TableCell>
                                    <TableCell align='right'>Debit</TableCell>
                                    <TableCell align='right'>Credit</TableCell>
                                    <TableCell align='right'>Balance</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {entries.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} align='center' sx={{ color: 'text.secondary' }}>
                                            No activity for this shop.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {entries.map((e, i) => (
                                    <TableRow key={i} hover>
                                        <TableCell>{e.date ? format(new Date(e.date), 'dd MMM yyyy') : '-'}</TableCell>
                                        <TableCell>{e.description}</TableCell>
                                        <TableCell align='right'>{e.debit ? formatInr(e.debit) : '—'}</TableCell>
                                        <TableCell align='right' sx={{ color: e.credit ? 'success.main' : undefined }}>
                                            {e.credit ? formatInr(e.credit) : '—'}
                                        </TableCell>
                                        <TableCell align='right' sx={{ fontWeight: 600 }}>{formatInr(e.balance)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button startIcon={<DownloadIcon />} onClick={handleCsv} disabled={!ledger}>CSV</Button>
                <Button startIcon={<WhatsAppIcon />} onClick={handleWhatsApp} disabled={!ledger} color='success'>WhatsApp</Button>
                <Button startIcon={<PrintIcon />} onClick={handlePrint} disabled={!ledger} variant='contained'>Print</Button>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
}
