import { type FC, type ReactNode } from 'react';
import {
    Box,
    Chip,
    IconButton,
    Tooltip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import BuildIcon from '@mui/icons-material/Build';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { FUEL, MAINT, formatCurrency, formatNumber, type EntryType, type LogEvent } from './fuelMaintenanceShared';

export const formatDate = (iso?: string): string =>
    iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// ─── Stacked fuel/maintenance cost bar — the page's functional signature ─────────
export const CostBar: FC<{ fuel: number; maint: number; max: number; height?: number }> = ({ fuel, maint, max, height = 10 }) => {
    const total = fuel + maint;
    const scale = max > 0 ? Math.max(total / max, total > 0 ? 0.04 : 0) : 0;
    const fuelPct = total > 0 ? (fuel / total) * 100 : 0;
    return (
        <Box sx={{ height, borderRadius: 999, bgcolor: 'rgba(148, 163, 184, 0.16)', overflow: 'hidden', width: '100%' }}>
            <Box sx={{ display: 'flex', height: '100%', width: `${scale * 100}%`, borderRadius: 999, overflow: 'hidden', transition: 'width 0.4s ease' }}>
                <Box sx={{ width: `${fuelPct}%`, bgcolor: FUEL }} />
                <Box sx={{ flex: 1, bgcolor: MAINT }} />
            </Box>
        </Box>
    );
};

// ─── Fuel / Maintenance type chip ────────────────────────────────────────────────
export const TypeChip: FC<{ type: EntryType }> = ({ type }) => {
    const accent = type === 'Fuel' ? FUEL : MAINT;
    return (
        <Chip
            size='small'
            icon={type === 'Fuel'
                ? <LocalGasStationIcon sx={{ fontSize: '0.8rem !important', color: `${accent} !important` }} />
                : <BuildIcon sx={{ fontSize: '0.75rem !important', color: `${accent} !important` }} />}
            label={type}
            sx={{ height: 22, fontSize: '0.66rem', fontWeight: 700, color: accent, bgcolor: `${accent}1f`, border: `1px solid ${accent}44`, '& .MuiChip-icon': { ml: '5px' } }}
        />
    );
};

// ─── Compact metric tile ─────────────────────────────────────────────────────────
export const StatTile: FC<{ bg: string; accent: string; label: string; value: string; sub?: string; icon?: ReactNode }> = ({ bg, accent, label, value, sub, icon }) => (
    <Box sx={{ bgcolor: bg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '14px', px: 2, py: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5, color: accent }}>
            {icon}
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>{label}</Typography>
        </Box>
        <Typography sx={{ fontWeight: 900, fontSize: '1.25rem', lineHeight: 1.1, color: accent, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
        {sub && <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.4 }}>{sub}</Typography>}
    </Box>
);

// ─── Unified fuel + maintenance activity table (shared by the tab and the drawer) ─
interface ActivityTableProps {
    log: LogEvent[];
    showVehicle?: boolean;
    onDelete: (entry: LogEvent) => void;
    emptyText?: string;
}

export const ActivityTable: FC<ActivityTableProps> = ({ log, showVehicle = true, onDelete, emptyText = 'No entries to show.' }) => {
    if (log.length === 0) {
        return (
            <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant='body2' color='text.secondary' fontWeight={600}>{emptyText}</Typography>
            </Box>
        );
    }
    const headers = showVehicle
        ? ['Date', 'Vehicle', 'Type', 'Details', 'Odometer', 'Amount', '']
        : ['Date', 'Type', 'Details', 'Odometer', 'Amount', ''];
    const border = 'rgba(148,163,184,0.08)';
    return (
        <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size='small' sx={{ minWidth: showVehicle ? 720 : 560 }}>
                <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(148,163,184,0.06)' }}>
                        {headers.map((h, i) => (
                            <TableCell
                                key={h || `h-${i}`}
                                align={h === 'Amount' || h === 'Odometer' ? 'right' : 'left'}
                                sx={{ color: 'text.secondary', fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, borderColor: 'rgba(148,163,184,0.14)', py: 1 }}
                            >
                                {h}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {log.map((e) => {
                        const accent = e.type === 'Fuel' ? FUEL : MAINT;
                        return (
                            <TableRow key={e.key} sx={{ '&:hover': { bgcolor: 'rgba(148,163,184,0.05)' } }}>
                                <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: border, whiteSpace: 'nowrap' }}>{formatDate(e.date)}</TableCell>
                                {showVehicle && <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', borderColor: border, whiteSpace: 'nowrap' }}>{e.reg}</TableCell>}
                                <TableCell sx={{ borderColor: border }}><TypeChip type={e.type} /></TableCell>
                                <TableCell sx={{ fontSize: '0.8rem', color: 'text.primary', borderColor: border, maxWidth: 320 }}>{e.details}</TableCell>
                                <TableCell align='right' sx={{ fontSize: '0.78rem', color: 'text.secondary', fontVariantNumeric: 'tabular-nums', borderColor: border, whiteSpace: 'nowrap' }}>{e.km ? `${formatNumber(e.km)} km` : '—'}</TableCell>
                                <TableCell align='right' sx={{ fontWeight: 800, fontSize: '0.82rem', color: accent, fontVariantNumeric: 'tabular-nums', borderColor: border, whiteSpace: 'nowrap' }}>{formatCurrency(e.amount)}</TableCell>
                                <TableCell align='center' sx={{ borderColor: border }}>
                                    <Tooltip title='Delete entry'>
                                        <IconButton size='small' onClick={() => onDelete(e)} sx={{ color: 'text.disabled', '&:hover': { color: 'error.main', bgcolor: 'rgba(239,68,68,0.08)' } }}>
                                            <DeleteOutlineIcon sx={{ fontSize: 17 }} />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
};
