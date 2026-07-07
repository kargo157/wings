import { useState } from 'react';
import { Box, Button, Card, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

import { useGetApiCollectionsAging } from '../../api/generated/collections/collections';
import type { AgingRow } from '../../api/generated/models';
import { exportToCsv, formatInr, shareOnWhatsApp } from '../../utils/exportUtils';
import ShopLedgerDialog from './ShopLedgerDialog';

const money = (v: unknown) => formatInr(typeof v === 'number' ? v : 0);

export default function AgingReport() {
    const { data, isLoading, isError } = useGetApiCollectionsAging();
    const [ledgerShopId, setLedgerShopId] = useState<number | null>(null);

    const rows = data?.data ?? [];
    const totals = data?.totals;

    const handleWhatsAppReminder = (row: AgingRow) => {
        const text = [
            `*Payment Reminder — WINGS*`,
            `Dear ${row.owner || row.shopName},`,
            ``,
            `Your outstanding balance is *${formatInr(row.totalOutstanding)}*.`,
            row.over90 ? `Overdue beyond 90 days: ${formatInr(row.over90)}.` : '',
            ``,
            `Kindly arrange the payment at the earliest. Thank you!`,
        ].filter(Boolean).join('\n');
        shareOnWhatsApp(text, row.phone);
    };

    const columns: GridColDef<AgingRow>[] = [
        { field: 'shopName', headerName: 'Shop', flex: 1, minWidth: 170 },
        { field: 'owner', headerName: 'Owner', width: 140 },
        { field: 'openingBalance', headerName: 'Opening', width: 110, type: 'number', valueFormatter: money },
        { field: 'current', headerName: '0–30 d', width: 110, type: 'number', valueFormatter: money },
        { field: 'days31to60', headerName: '31–60 d', width: 110, type: 'number', valueFormatter: money },
        { field: 'days61to90', headerName: '61–90 d', width: 110, type: 'number', valueFormatter: money },
        {
            field: 'over90', headerName: '90+ d', width: 120, type: 'number',
            renderCell: (p) => (
                <Box sx={{ color: Number(p.value) > 0 ? 'error.main' : 'inherit', fontWeight: Number(p.value) > 0 ? 700 : 400 }}>
                    {money(p.value)}
                </Box>
            ),
        },
        {
            field: 'totalOutstanding', headerName: 'Total Due', width: 140, type: 'number',
            renderCell: (p) => (
                <Stack direction='row' spacing={0.5} alignItems='center' sx={{ height: '100%' }}>
                    <Typography variant='body2' sx={{ fontWeight: 700 }}>{money(p.value)}</Typography>
                    {p.row.overCreditLimit && <Chip label='over limit' color='error' size='small' />}
                </Stack>
            ),
        },
        {
            field: 'actions', headerName: '', width: 120, sortable: false, filterable: false,
            renderCell: (p) => (
                <Stack direction='row' spacing={0.5} alignItems='center' sx={{ height: '100%' }}>
                    <Button size='small' onClick={() => setLedgerShopId(p.row.shopId ?? null)} startIcon={<ReceiptLongIcon />}>
                        Ledger
                    </Button>
                    <Button size='small' color='success' onClick={() => handleWhatsAppReminder(p.row)} sx={{ minWidth: 36, px: 0.5 }}>
                        <WhatsAppIcon fontSize='small' />
                    </Button>
                </Stack>
            ),
        },
    ];

    const handleCsv = () => {
        exportToCsv('receivables-aging', rows.map((r) => ({
            shopCode: r.shopCode ?? '',
            shopName: r.shopName ?? '',
            owner: r.owner ?? '',
            openingBalance: r.openingBalance ?? 0,
            current: r.current ?? 0,
            days31to60: r.days31to60 ?? 0,
            days61to90: r.days61to90 ?? 0,
            over90: r.over90 ?? 0,
            totalOutstanding: r.totalOutstanding ?? 0,
        })), [
            { key: 'shopCode', label: 'Code' },
            { key: 'shopName', label: 'Shop' },
            { key: 'owner', label: 'Owner' },
            { key: 'openingBalance', label: 'Opening' },
            { key: 'current', label: '0-30 days' },
            { key: 'days31to60', label: '31-60 days' },
            { key: 'days61to90', label: '61-90 days' },
            { key: 'over90', label: '90+ days' },
            { key: 'totalOutstanding', label: 'Total Outstanding' },
        ]);
    };

    if (isLoading) {return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;}
    if (isError) {return <Typography color='error' sx={{ p: 3 }}>Failed to load aging report.</Typography>;}

    return (
        <Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mb: 2 }}>
                <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                    <Chip label={`Total due: ${formatInr(totals?.totalOutstanding)}`} color='warning' sx={{ fontWeight: 700 }} />
                    <Chip label={`90+ days: ${formatInr(totals?.over90)}`} color={Number(totals?.over90) > 0 ? 'error' : 'default'} variant='outlined' />
                    <Chip label={`${rows.length} shops with dues`} variant='outlined' />
                </Stack>
                <Button startIcon={<DownloadIcon />} onClick={handleCsv} variant='outlined' size='small'>
                    Export CSV
                </Button>
            </Stack>

            <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(r) => r.shopId ?? 0}
                    initialState={{ pagination: { paginationModel: { pageSize: 15 } } }}
                    pageSizeOptions={[15, 30, 50]}
                    disableRowSelectionOnClick
                    density='compact'
                    sx={{ border: 'none' }}
                />
            </Card>

            <ShopLedgerDialog
                shopId={ledgerShopId}
                open={ledgerShopId !== null}
                onClose={() => setLedgerShopId(null)}
            />
        </Box>
    );
}
