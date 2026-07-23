import { useMemo, useState, type FC } from 'react';
import {
    Box,
    Typography,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    useTheme,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import BuildIcon from '@mui/icons-material/Build';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SpeedIcon from '@mui/icons-material/Speed';
import type { Vehicle, VehicleDieselItem, VehicleMaintenanceItem } from '../../api/generated/models';
import LogEntryDialog from './LogEntryDialog';
import {
    FUEL,
    MAINT,
    RUNNING_GRADIENT,
    formatCurrency,
    formatNumber,
    relativeDay,
    availableMonths,
    monthLabel,
    buildLog,
    buildRollups,
    buildFleetTotals,
    type EntryType,
    type LogEvent,
    type VehicleRollup,
} from './fuelMaintenanceShared';

interface FuelMaintenanceDashboardProps {
    vehicles: Vehicle[];
    isSaving?: boolean;
    onLog: (vehicleId: number, type: EntryType, item: VehicleDieselItem | VehicleMaintenanceItem) => void;
    onDelete: (vehicleId: number, type: EntryType, index: number) => void;
}

const formatDate = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// ─── A stacked fuel/maintenance cost bar — the page's functional signature ──────
const CostBar: FC<{ fuel: number; maint: number; max: number; height?: number }> = ({ fuel, maint, max, height = 10 }) => {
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

const FuelMaintenanceDashboard: FC<FuelMaintenanceDashboardProps> = ({ vehicles, isSaving, onLog, onDelete }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const [vehicleFilter, setVehicleFilter] = useState<number | ''>('');
    const [monthFilter, setMonthFilter] = useState<string>('');
    const [logOpen, setLogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<LogEvent | null>(null);

    const months = useMemo(() => availableMonths(vehicles), [vehicles]);
    const rollups = useMemo(() => buildRollups(vehicles, monthFilter), [vehicles, monthFilter]);
    const log = useMemo(() => buildLog(vehicles, vehicleFilter, monthFilter), [vehicles, vehicleFilter, monthFilter]);

    const scopedRollups = useMemo(
        () => (vehicleFilter === '' ? rollups : rollups.filter((r) => r.vehicleId === vehicleFilter)),
        [rollups, vehicleFilter],
    );
    const totals = useMemo(() => buildFleetTotals(scopedRollups), [scopedRollups]);
    const maxTotal = useMemo(() => Math.max(1, ...rollups.map((r) => r.total)), [rollups]);

    const fuelCount = log.filter((e) => e.type === 'Fuel').length;
    const maintCount = log.filter((e) => e.type === 'Maintenance').length;

    const tileBg = isDark ? 'rgba(30, 41, 59, 0.45)' : 'rgba(255, 255, 255, 0.6)';
    const panelBg = isDark ? 'rgba(30, 41, 59, 0.35)' : 'rgba(255, 255, 255, 0.5)';
    const microLabel = { fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' } as const;
    const scopeNote = [vehicleFilter === '' ? 'All vehicles' : vehicles.find((v) => v.id === vehicleFilter)?.registrationNumber, monthLabel(monthFilter)].join(' · ');

    const hasAnyData = rollups.length > 0 || log.length > 0;

    return (
        <Box sx={{ width: '100%', px: { xs: 2, md: 3 }, pt: { xs: 2, md: 3 } }}>
            {/* ── Header ── */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', md: 'flex-end' }, gap: 2, mb: 2.5 }}>
                <Box>
                    <Typography variant='h4' sx={{ fontWeight: 900, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1.25, fontSize: { xs: '1.4rem', sm: '2.125rem' } }}>
                        <Box component='span' sx={{ fontSize: '1.1em' }}>⛽</Box> Fuel &amp; Maintenance
                    </Typography>
                    <Typography variant='body1' sx={{ color: 'text.secondary', fontWeight: 500, mt: 0.25 }}>
                        Fleet running-cost log · fuel + repairs across every truck
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', alignItems: 'center' }}>
                    <FormControl size='small' sx={{ minWidth: 150 }}>
                        <InputLabel id='veh-filter'>Vehicle</InputLabel>
                        <Select labelId='veh-filter' label='Vehicle' value={vehicleFilter === '' ? '' : String(vehicleFilter)} onChange={(e) => setVehicleFilter(e.target.value === '' ? '' : Number(e.target.value))}>
                            <MenuItem value=''>All vehicles</MenuItem>
                            {vehicles.map((v) => (
                                <MenuItem key={v.id} value={String(v.id)}>{v.registrationNumber}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl size='small' sx={{ minWidth: 140 }}>
                        <InputLabel id='month-filter'>Period</InputLabel>
                        <Select labelId='month-filter' label='Period' value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
                            <MenuItem value=''>All time</MenuItem>
                            {months.map((m) => (
                                <MenuItem key={m} value={m}>{monthLabel(m)}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        disabled={vehicles.length === 0}
                        onClick={() => setLogOpen(true)}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px', px: 2, boxShadow: 'none', '&:hover': { boxShadow: '0 4px 12px rgba(99,102,241,0.28)' } }}
                    >
                        Log Entry
                    </Button>
                </Box>
            </Box>

            {vehicles.length === 0 ? (
                <Alert severity='info' sx={{ borderRadius: '14px' }}>
                    No vehicles yet. Add trucks in{' '}
                    <RouterLink to='/vehicles' style={{ color: 'inherit', fontWeight: 700 }}>Master Data → Vehicles</RouterLink>{' '}
                    to start logging fuel and maintenance.
                </Alert>
            ) : (
                <>
                    {/* ── KPI hero: running cost split into fuel vs maintenance + fleet mileage ── */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1.7fr 1fr 1fr 1fr' }, gap: 1.5, mb: 2.5 }}>
                        {/* Primary: total running cost with composition bar */}
                        <Box sx={{ gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' }, bgcolor: tileBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '18px', px: 3, py: 2.25, backdropFilter: 'blur(10px)' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <Typography sx={microLabel}>Total Running Cost</Typography>
                                <Typography sx={{ ...microLabel, letterSpacing: '0.02em' }}>{scopeNote}</Typography>
                            </Box>
                            <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.9rem', md: '2.3rem' }, letterSpacing: '-0.02em', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', my: 0.75 }}>
                                {formatCurrency(totals.total)}
                            </Typography>
                            <CostBar fuel={totals.fuelSpend} maint={totals.maintSpend} max={totals.total} height={12} />
                            <Box sx={{ display: 'flex', gap: 2.5, mt: 1.25 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: FUEL }} />
                                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(totals.fuelSpend)}</Typography>
                                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>fuel</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: MAINT }} />
                                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(totals.maintSpend)}</Typography>
                                    <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>repairs</Typography>
                                </Box>
                            </Box>
                        </Box>

                        {/* Fuel */}
                        <StatTile bg={tileBg} accent={FUEL} label='Fuel Spend' value={formatCurrency(totals.fuelSpend)} sub={`${fuelCount} refills · ${formatNumber(totals.liters)} L`} icon={<LocalGasStationIcon sx={{ fontSize: 16 }} />} />
                        {/* Maintenance */}
                        <StatTile bg={tileBg} accent={MAINT} label='Maintenance' value={formatCurrency(totals.maintSpend)} sub={`${maintCount} ${maintCount === 1 ? 'repair' : 'repairs'}`} icon={<BuildIcon sx={{ fontSize: 15 }} />} />
                        {/* Mileage */}
                        <Box sx={{ bgcolor: tileBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '18px', px: 2.5, py: 1.75, backdropFilter: 'blur(10px)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                                <SpeedIcon sx={{ fontSize: 16, color: '#A855F7' }} />
                                <Typography sx={microLabel}>Fleet Mileage</Typography>
                            </Box>
                            <Typography sx={{ fontWeight: 900, fontSize: '1.5rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', background: RUNNING_GRADIENT, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {totals.mileage ? `${totals.mileage.toFixed(1)}` : '—'}
                                <Box component='span' sx={{ fontSize: '0.8rem', WebkitTextFillColor: theme.palette.text.secondary, ml: 0.5 }}>km/L</Box>
                            </Typography>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.5 }}>
                                {totals.costPerKm ? `${formatCurrency(totals.costPerKm)}/km · ${formatNumber(totals.kmTraveled)} km run` : 'Add odometer + ₹/L to track'}
                            </Typography>
                        </Box>
                    </Box>

                    {!hasAnyData ? (
                        <Box sx={{ textAlign: 'center', py: 8, bgcolor: panelBg, borderRadius: '18px', border: '1px solid rgba(148,163,184,0.16)' }}>
                            <Typography variant='h6' sx={{ fontWeight: 700, mb: 0.5 }}>Nothing logged for {monthLabel(monthFilter).toLowerCase()}</Typography>
                            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>Record a fuel refill or a repair to start building the fleet cost history.</Typography>
                            <Button variant='contained' startIcon={<AddIcon />} onClick={() => setLogOpen(true)} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}>Log Entry</Button>
                        </Box>
                    ) : (
                        <>
                            {/* ── Per-vehicle rollup (only meaningful across the fleet) ── */}
                            {vehicleFilter === '' && rollups.length > 0 && (
                                <Box sx={{ mb: 2.5 }}>
                                    <SectionHeading title='Running cost by vehicle' hint={`${rollups.length} ${rollups.length === 1 ? 'vehicle' : 'vehicles'} · tap to filter`} />
                                    <Box sx={{ bgcolor: panelBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '16px', backdropFilter: 'blur(10px)', overflow: 'hidden' }}>
                                        {rollups.map((r) => (
                                            <VehicleRollupRow key={r.vehicleId} rollup={r} max={maxTotal} onSelect={() => setVehicleFilter(r.vehicleId)} />
                                        ))}
                                    </Box>
                                </Box>
                            )}

                            {/* ── Unified activity log ── */}
                            <SectionHeading title='Activity log' hint={`${log.length} ${log.length === 1 ? 'entry' : 'entries'}`} />
                            <Box sx={{ bgcolor: panelBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '16px', backdropFilter: 'blur(10px)', overflow: 'hidden' }}>
                                <TableContainer sx={{ overflowX: 'auto' }}>
                                    <Table size='small' sx={{ minWidth: 720 }}>
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: 'rgba(148,163,184,0.06)' }}>
                                                {['Date', 'Vehicle', 'Type', 'Details', 'Odometer', 'Amount', ''].map((h, i) => (
                                                    <TableCell key={h || `act-${i}`} align={h === 'Amount' ? 'right' : h === 'Odometer' ? 'right' : 'left'} sx={{ color: 'text.secondary', fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, borderColor: 'rgba(148,163,184,0.14)', py: 1 }}>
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
                                                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(148,163,184,0.08)', whiteSpace: 'nowrap' }}>{formatDate(e.date)}</TableCell>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', borderColor: 'rgba(148,163,184,0.08)', whiteSpace: 'nowrap' }}>{e.reg}</TableCell>
                                                        <TableCell sx={{ borderColor: 'rgba(148,163,184,0.08)' }}>
                                                            <Chip
                                                                size='small'
                                                                icon={e.type === 'Fuel' ? <LocalGasStationIcon sx={{ fontSize: '0.8rem !important', color: `${accent} !important` }} /> : <BuildIcon sx={{ fontSize: '0.75rem !important', color: `${accent} !important` }} />}
                                                                label={e.type}
                                                                sx={{ height: 22, fontSize: '0.66rem', fontWeight: 700, color: accent, bgcolor: `${accent}1f`, border: `1px solid ${accent}44`, '& .MuiChip-icon': { ml: '5px' } }}
                                                            />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '0.8rem', color: 'text.primary', borderColor: 'rgba(148,163,184,0.08)', maxWidth: 320 }}>{e.details}</TableCell>
                                                        <TableCell align='right' sx={{ fontSize: '0.78rem', color: 'text.secondary', fontVariantNumeric: 'tabular-nums', borderColor: 'rgba(148,163,184,0.08)', whiteSpace: 'nowrap' }}>{e.km ? `${formatNumber(e.km)} km` : '—'}</TableCell>
                                                        <TableCell align='right' sx={{ fontWeight: 800, fontSize: '0.82rem', color: accent, fontVariantNumeric: 'tabular-nums', borderColor: 'rgba(148,163,184,0.08)', whiteSpace: 'nowrap' }}>{formatCurrency(e.amount)}</TableCell>
                                                        <TableCell align='center' sx={{ borderColor: 'rgba(148,163,184,0.08)' }}>
                                                            <Tooltip title='Delete entry'>
                                                                <IconButton size='small' onClick={() => setDeleteTarget(e)} sx={{ color: 'text.disabled', '&:hover': { color: 'error.main', bgcolor: 'rgba(239,68,68,0.08)' } }}>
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
                            </Box>
                        </>
                    )}
                </>
            )}

            {/* ── Log entry dialog ── */}
            <LogEntryDialog
                open={logOpen}
                vehicles={vehicles}
                defaultVehicleId={vehicleFilter}
                isSaving={isSaving}
                onClose={() => setLogOpen(false)}
                onSubmit={onLog}
            />

            {/* ── Delete confirmation ── */}
            <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth='xs' fullWidth>
                <DialogTitle sx={{ fontWeight: 800 }}>Delete this entry?</DialogTitle>
                <DialogContent>
                    {deleteTarget && (
                        <Typography variant='body2' color='text.secondary'>
                            {deleteTarget.type} · {deleteTarget.reg} · {formatDate(deleteTarget.date)} · {formatCurrency(deleteTarget.amount)}. This can't be undone.
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
                    <Button
                        variant='contained'
                        color='error'
                        disabled={isSaving}
                        onClick={() => {
                            if (deleteTarget) { onDelete(deleteTarget.vehicleId, deleteTarget.type, deleteTarget.idx); }
                            setDeleteTarget(null);
                        }}
                        sx={{ fontWeight: 700 }}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

// ─── Small presentational helpers ───────────────────────────────────────────────

const StatTile: FC<{ bg: string; accent: string; label: string; value: string; sub: string; icon: React.ReactNode }> = ({ bg, accent, label, value, sub, icon }) => (
    <Box sx={{ bgcolor: bg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '18px', px: 2.5, py: 1.75, backdropFilter: 'blur(10px)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5, color: accent }}>
            {icon}
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>{label}</Typography>
        </Box>
        <Typography sx={{ fontWeight: 900, fontSize: '1.5rem', lineHeight: 1.1, color: accent, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.5 }}>{sub}</Typography>
    </Box>
);

const SectionHeading: FC<{ title: string; hint: string }> = ({ title, hint }) => (
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 1, mt: 0.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>{title}</Typography>
        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 600 }}>{hint}</Typography>
    </Box>
);

const statusHex = (status?: string) => (status === 'Active' ? '#22C55E' : status === 'Maintenance' ? '#F59E0B' : status === 'Inactive' ? '#EF4444' : '#94A3B8');

const VehicleRollupRow: FC<{ rollup: VehicleRollup; max: number; onSelect: () => void }> = ({ rollup: r, max, onSelect }) => (
    <Box
        onClick={onSelect}
        sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(150px, 1.4fr) minmax(120px, 2fr) 110px 96px 92px' },
            alignItems: 'center',
            gap: { xs: 1, md: 2 },
            px: 2.5,
            py: 1.5,
            cursor: 'pointer',
            borderLeft: `3px solid ${statusHex(r.status)}`,
            borderBottom: '1px solid rgba(148,163,184,0.1)',
            transition: 'background 0.15s',
            '&:hover': { bgcolor: 'rgba(148,163,184,0.06)' },
            '&:last-of-type': { borderBottom: 'none' },
        }}
    >
        {/* Vehicle */}
        <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reg}</Typography>
            <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary' }}>{r.entries} entries · {relativeDay(r.lastActivity)}</Typography>
        </Box>
        {/* Composition bar */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <CostBar fuel={r.fuelSpend} maint={r.maintSpend} max={max} />
            <Box sx={{ display: 'flex', gap: 1.5, mt: 0.6 }}>
                <Typography sx={{ fontSize: '0.66rem', color: FUEL, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(r.fuelSpend)}</Typography>
                <Typography sx={{ fontSize: '0.66rem', color: MAINT, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(r.maintSpend)}</Typography>
            </Box>
        </Box>
        {/* Total */}
        <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography sx={{ fontWeight: 900, fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(r.total)}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>total</Typography>
        </Box>
        {/* Mileage */}
        <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: r.mileage ? '#A855F7' : 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>{r.mileage ? `${r.mileage.toFixed(1)}` : '—'}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>km/L</Typography>
        </Box>
        {/* Cost per km */}
        <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}>{r.costPerKm ? formatCurrency(r.costPerKm) : '—'}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>₹/km</Typography>
        </Box>
    </Box>
);

export default FuelMaintenanceDashboard;
