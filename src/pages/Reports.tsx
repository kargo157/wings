import { useState } from 'react';
import { Box, Stack, Tab, Tabs, Typography } from '@mui/material';

import AgingReport from '../components/reports/AgingReport';
import DriverSettlementReport from '../components/reports/DriverSettlementReport';
import ReconciliationReport from '../components/reports/ReconciliationReport';

export default function Reports() {
    const [tab, setTab] = useState(0);

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
                <Typography
                    variant='h4'
                    sx={{
                        fontWeight: 900,
                        color: 'text.primary',
                        letterSpacing: '-0.02em',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        fontSize: { xs: '1.25rem', sm: '2.125rem' },
                    }}
                >
                    <Box component='span' sx={{ fontSize: '1.2em' }}>📋</Box> Reports
                </Typography>
            </Stack>
            <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
                variant='scrollable'
                allowScrollButtonsMobile
            >
                <Tab label='Outstanding (Aging)' />
                <Tab label='Driver Settlement' />
                <Tab label='Bird Reconciliation' />
            </Tabs>

            {tab === 0 && <AgingReport />}
            {tab === 1 && <DriverSettlementReport />}
            {tab === 2 && <ReconciliationReport />}
        </Box>
    );
}
