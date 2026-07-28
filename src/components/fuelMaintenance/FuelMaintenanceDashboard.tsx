import { useMemo, useState, type FC, type ReactNode } from 'react';
import {
    Box,
    Typography,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Tabs,
    Tab,
    Chip,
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
import SpeedIcon from '@mui/icons-material/Speed';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { Vehicle, VehicleDieselItem, VehicleMaintenanceItem } from '../../api/generated/models';
import LogEntryDialog from './LogEntryDialog';
import VehicleDetailDrawer from './VehicleDetailDrawer';
import { CostBar, ActivityTable, formatDate } from './fuelMaintenanceUI';
import {
    FUEL,
    MAINT,
    RUNNING_GRADIENT,
    formatCurrency,
    formatNumber,
    relativeDay,
    availableMonths,
    monthLabel,
    statusHex,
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

const FuelMaintenanceDashboard: FC<FuelMaintenanceDashboardProps> = ({ vehicles, isSaving, onLog, onDelete }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    // Filters scope the KPI hero + both tabs.
    const [vehicleFilter, setVehicleFilter] = useState<number | ''>('');
    const [monthFilter, setMonthFilter] = useState<string>('');
    const [activeTab, setActiveTab] = useState(0);

    // Overlays.
    const [drawerVehicleId, setDrawerVehicleId] = useState<number | null>(null);
    const [logOpen, setLogOpen] = useState(false);
    const [logVehicle, setLogVehicle] = useState<number | ''>('');
    const [deleteTarget, setDeleteTarget] = useState<LogEvent | null>(null);

    const months = useMemo(() => availableMonths(vehicles), [vehicles]);
    const rollups = useMemo(() => buildRollups(vehicles, monthFilter), [vehicles, monthFilter]);
    const log = useMemo(() => buildLog(vehicles, vehicleFilter, monthFilter), [vehicles, vehicleFilter, monthFilter]);

    const scopedRollups = useMemo(
        () => (vehicleFilter === '' ? rollups : rollups.filter((r) => r.vehicleId === vehicleFilter)),
        [rollups, vehicleFilter],
    );
    const totals = useMemo(() => buildFleetTotals(scopedRollups), [scopedRollups]);
    const maxTotal = useMemo(() => Math.max(1, ...scopedRollups.map((r) => r.total)), [scopedRollups]);

    const fuelCount = log.filter((e) => e.type === 'Fuel').length;
    const maintCount = log.filter((e) => e.type === 'Maintenance').length;

    const tileBg = isDark ? 'rgba(30, 41, 59, 0.45)' : 'rgba(255, 255, 255, 0.6)';
    const panelBg = isDark ? 'rgba(30, 41, 59, 0.35)' : 'rgba(255, 255, 255, 0.5)';
    const microLabel = { fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' } as const;

    const selectedVehicleReg = vehicleFilter === '' ? 'All vehicles' : vehicles.find((v) => v.id === vehicleFilter)?.registrationNumber ?? '—';
    const scopeNote = `${selectedVehicleReg} · ${monthLabel(monthFilter)}`;
    const scopeLabel = `${vehicleFilter === '' ? 'the fleet' : selectedVehicleReg}${monthFilter === '' ? '' : ` in ${monthLabel(monthFilter)}`}`;

    const drawerVehicle = drawerVehicleId === null ? null : vehicles.find((v) => v.id === drawerVehicleId) ?? null;

    const openLog = (vehicleId?: number) => {
        setLogVehicle(vehicleId ?? vehicleFilter);
        setLogOpen(true);
    };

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
                        onClick={() => openLog()}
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
                                <LegendDot color={FUEL} value={formatCurrency(totals.fuelSpend)} label='fuel' />
                                <LegendDot color={MAINT} value={formatCurrency(totals.maintSpend)} label='repairs' />
                            </Box>
                        </Box>

                        {/* Fuel */}
                        <HeroStat accent={FUEL} label='Fuel Spend' value={formatCurrency(totals.fuelSpend)} sub={`${fuelCount} refills · ${formatNumber(totals.liters)} L`} icon={<LocalGasStationIcon sx={{ fontSize: 16 }} />} bg={tileBg} />
                        {/* Maintenance */}
                        <HeroStat accent={MAINT} label='Maintenance' value={formatCurrency(totals.maintSpend)} sub={`${maintCount} ${maintCount === 1 ? 'repair' : 'repairs'}`} icon={<BuildIcon sx={{ fontSize: 15 }} />} bg={tileBg} />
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

                    {/* ── Tabs ── */}
                    <Tabs
                        value={activeTab}
                        onChange={(_, v: number) => setActiveTab(v)}
                        sx={{
                            minHeight: 42,
                            mb: 2,
                            borderBottom: '1px solid rgba(148,163,184,0.14)',
                            '& .MuiTabs-indicator': { height: 3, borderRadius: 3, bgcolor: 'primary.main' },
                            '& .MuiTab-root': { minHeight: 42, textTransform: 'none', fontWeight: 700, fontSize: '0.9rem', color: 'text.secondary', '&.Mui-selected': { color: 'text.primary' } },
                        }}
                    >
                        <Tab label={<TabLabel icon={<DirectionsCarIcon sx={{ fontSize: 18 }} />} text='Running cost by vehicle' count={scopedRollups.length} />} />
                        <Tab label={<TabLabel icon={<ReceiptLongIcon sx={{ fontSize: 18 }} />} text='Activity log' count={log.length} />} />
                    </Tabs>

                    {/* ── Tab 0: per-vehicle rollup (click a row → detail drawer) ── */}
                    {activeTab === 0 && (
                        scopedRollups.length > 0 ? (
                            <Box sx={{ bgcolor: panelBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '16px', backdropFilter: 'blur(10px)', overflow: 'hidden' }}>
                                {/* ── Header row ── */}
                                <Box sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr auto', md: 'minmax(150px, 1.4fr) minmax(120px, 2fr) 104px 88px 84px 28px' },
                                    alignItems: 'center',
                                    gap: { xs: 1, md: 2 },
                                    px: 2.5,
                                    py: 1.5,
                                    borderBottom: '1px solid rgba(148,163,184,0.18)',
                                    bgcolor: 'rgba(148,163,184,0.06)',
                                }}>
                                    <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>Vehicle</Typography>
                                    <Typography sx={{ display: { xs: 'none', md: 'block' }, fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>Cost Breakdown</Typography>
                                    <Typography sx={{ display: { xs: 'none', md: 'block' }, fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', textAlign: 'right' }}>Total</Typography>
                                    <Typography sx={{ display: { xs: 'none', md: 'block' }, fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', textAlign: 'right' }}>Mileage</Typography>
                                    <Typography sx={{ display: { xs: 'none', md: 'block' }, fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', textAlign: 'right' }}>Cost/KM</Typography>
                                    <Box />
                                </Box>
                                {/* ── Data rows ── */}
                                {scopedRollups.map((r) => (
                                    <VehicleRollupRow key={r.vehicleId} rollup={r} max={maxTotal} onSelect={() => setDrawerVehicleId(r.vehicleId)} />
                                ))}
                            </Box>
                        ) : (
                            <EmptyState scope={scopeLabel} onLog={() => openLog()} bg={panelBg} />
                        )
                    )}

                    {/* ── Tab 1: unified activity log ── */}
                    {activeTab === 1 && (
                        <Box sx={{ bgcolor: panelBg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '16px', backdropFilter: 'blur(10px)', overflow: 'hidden' }}>
                            <ActivityTable log={log} onDelete={setDeleteTarget} emptyText={`No fuel or maintenance for ${scopeLabel}.`} />
                        </Box>
                    )}
                </>
            )}

            {/* ── Vehicle detail drawer ── */}
            <VehicleDetailDrawer
                vehicle={drawerVehicle}
                open={drawerVehicleId !== null}
                isSaving={isSaving}
                onClose={() => setDrawerVehicleId(null)}
                onRequestLog={(id) => openLog(id)}
                onRequestDelete={setDeleteTarget}
            />

            {/* ── Log entry dialog ── */}
            <LogEntryDialog
                open={logOpen}
                vehicles={vehicles}
                defaultVehicleId={logVehicle}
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

// ─── Presentational helpers ──────────────────────────────────────────────────────

const LegendDot: FC<{ color: string; value: string; label: string }> = ({ color, value, label }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color }} />
        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>{label}</Typography>
    </Box>
);

const HeroStat: FC<{ bg: string; accent: string; label: string; value: string; sub: string; icon: ReactNode }> = ({ bg, accent, label, value, sub, icon }) => (
    <Box sx={{ bgcolor: bg, border: '1px solid rgba(148,163,184,0.16)', borderRadius: '18px', px: 2.5, py: 1.75, backdropFilter: 'blur(10px)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5, color: accent }}>
            {icon}
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>{label}</Typography>
        </Box>
        <Typography sx={{ fontWeight: 900, fontSize: '1.5rem', lineHeight: 1.1, color: accent, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
        <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.5 }}>{sub}</Typography>
    </Box>
);

const TabLabel: FC<{ icon: ReactNode; text: string; count: number }> = ({ icon, text, count }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
        {icon}
        <Box component='span'>{text}</Box>
        <Chip label={count} size='small' sx={{ height: 19, minWidth: 19, fontSize: '0.66rem', fontWeight: 800, bgcolor: 'rgba(148,163,184,0.18)', color: 'text.secondary', '& .MuiChip-label': { px: 0.75 } }} />
    </Box>
);

const EmptyState: FC<{ scope: string; onLog: () => void; bg: string }> = ({ scope, onLog, bg }) => (
    <Box sx={{ textAlign: 'center', py: 8, bgcolor: bg, borderRadius: '16px', border: '1px solid rgba(148,163,184,0.16)' }}>
        <Typography variant='h6' sx={{ fontWeight: 700, mb: 0.5 }}>Nothing logged for {scope}</Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>Record a fuel refill or a repair to start building the cost history.</Typography>
        <Button variant='contained' startIcon={<AddIcon />} onClick={onLog} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}>Log Entry</Button>
    </Box>
);

const VehicleRollupRow: FC<{ rollup: VehicleRollup; max: number; onSelect: () => void }> = ({ rollup: r, max, onSelect }) => (
    <Box
        onClick={onSelect}
        role='button'
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } }}
        sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr auto', md: 'minmax(150px, 1.4fr) minmax(120px, 2fr) 104px 88px 84px 28px' },
            alignItems: 'center',
            gap: { xs: 1, md: 2 },
            px: 2.5,
            py: 1.5,
            cursor: 'pointer',
            borderLeft: `3px solid ${statusHex(r.status)}`,
            borderBottom: '1px solid rgba(148,163,184,0.1)',
            transition: 'background 0.15s',
            '&:hover': { bgcolor: 'rgba(148,163,184,0.06)' },
            '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '-2px' },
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
        <Box sx={{ textAlign: { xs: 'right', md: 'right' }, display: { xs: 'none', md: 'block' } }}>
            <Typography sx={{ fontWeight: 900, fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(r.total)}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>total</Typography>
        </Box>
        {/* Mileage */}
        <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: r.mileage ? '#A855F7' : 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>{r.mileage ? `${r.mileage.toFixed(1)}` : '—'}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>km/L</Typography>
        </Box>
        {/* Cost per km */}
        <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}>{r.costPerKm ? formatCurrency(r.costPerKm) : '—'}</Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>₹/km</Typography>
        </Box>
        {/* Mobile total + chevron affordance */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifySelf: 'end' }}>
            <Typography sx={{ display: { xs: 'block', md: 'none' }, fontWeight: 900, fontSize: '0.85rem', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(r.total)}</Typography>
            <ChevronRightIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
        </Box>
    </Box>
);

export default FuelMaintenanceDashboard;
