import { type FC } from 'react';
import { Drawer, Box, Typography, IconButton, Tooltip, Button, useTheme } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import BuildIcon from '@mui/icons-material/Build';
import SpeedIcon from '@mui/icons-material/Speed';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import type { Vehicle } from '../../api/generated/models';
import {
    FUEL,
    MAINT,
    RUNNING_GRADIENT,
    formatCurrency,
    formatNumber,
    statusHex,
    buildRollups,
    buildLog,
    type LogEvent,
} from './fuelMaintenanceShared';
import { StatTile, ActivityTable, formatDate } from './fuelMaintenanceUI';

interface VehicleDetailDrawerProps {
    vehicle: Vehicle | null;
    open: boolean;
    isSaving?: boolean;
    onClose: () => void;
    onRequestLog: (vehicleId: number) => void;
    onRequestDelete: (entry: LogEvent) => void;
}

// Service reminder colour: overdue = red, due soon = amber, otherwise green.
const serviceColor = (days?: number | null): string => {
    if (days === null || days === undefined) { return '#94A3B8'; }
    if (days < 0) { return '#EF4444'; }
    if (days <= 30) { return '#F59E0B'; }
    return '#22C55E';
};

const VehicleDetailDrawer: FC<VehicleDetailDrawerProps> = ({ vehicle, open, onClose, onRequestLog, onRequestDelete }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    if (!vehicle) { return null; }

    // The drawer is a full deep-dive: always all-time for this one vehicle.
    const roll = buildRollups([vehicle], '')[0];
    const log = buildLog([vehicle], '', '');
    const statusColor = statusHex(vehicle.status);
    const tileBg = isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.65)';

    const fuelSpend = roll?.fuelSpend ?? 0;
    const maintSpend = roll?.maintSpend ?? 0;
    const total = roll?.total ?? 0;
    const mileage = roll?.mileage ?? null;
    const costPerKm = roll?.costPerKm ?? null;
    const kmTraveled = roll?.kmTraveled ?? 0;
    const liters = roll?.liters ?? 0;

    const days = vehicle.daysUntilService;
    const svcColor = serviceColor(days);
    const serviceText = vehicle.serviceDate
        ? (typeof days === 'number'
            ? (days < 0 ? `${Math.abs(days)} days overdue` : days === 0 ? 'due today' : `in ${days} days`)
            : 'scheduled')
        : null;

    return (
        <Drawer
            anchor='right'
            open={open}
            onClose={onClose}
            sx={{ zIndex: theme.zIndex.modal - 1 }}
            PaperProps={{
                sx: {
                    width: { xs: '100%', md: '80%' },
                    height: '100%',
                    bgcolor: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(248, 250, 252, 0.98)',
                    backgroundImage: 'none',
                    backdropFilter: 'blur(18px)',
                    borderLeft: `3px solid ${statusColor}`,
                    display: 'flex',
                    flexDirection: 'column',
                },
            }}
        >
            {/* ── Sticky header: identity + metrics + action ── */}
            <Box
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 2,
                    px: { xs: 2, md: 3 },
                    pt: 2.5,
                    pb: 2,
                    borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
                    bgcolor: isDark ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(8px)',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: statusColor, flexShrink: 0, boxShadow: `0 0 10px ${statusColor}88` }} />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.1rem', md: '1.35rem' }, lineHeight: 1.2, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {vehicle.registrationNumber}
                            </Typography>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 600 }}>
                                {[vehicle.vehicleType, vehicle.make, vehicle.status].filter(Boolean).join(' · ')} · {log.length} {log.length === 1 ? 'entry' : 'entries'}
                            </Typography>
                        </Box>
                    </Box>
                    <Tooltip title='Close'>
                        <IconButton onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'rgba(148, 163, 184, 0.12)' } }}>
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* Metric tiles */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr) 1.6fr' }, gap: 1.25 }}>
                    <StatTile bg={tileBg} accent={FUEL} label='Fuel Spend' value={formatCurrency(fuelSpend)} sub={`${formatNumber(liters)} L`} icon={<LocalGasStationIcon sx={{ fontSize: 15 }} />} />
                    <StatTile bg={tileBg} accent={MAINT} label='Maintenance' value={formatCurrency(maintSpend)} icon={<BuildIcon sx={{ fontSize: 14 }} />} />
                    <StatTile bg={tileBg} accent={theme.palette.text.primary} label='Total' value={formatCurrency(total)} />
                    <Box sx={{ px: 2, py: 1.5, borderRadius: '14px', bgcolor: tileBg, border: '1px solid rgba(148,163,184,0.16)', gridColumn: { xs: '1 / -1', sm: 'auto' }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.4 }}>
                            <SpeedIcon sx={{ fontSize: 15, color: '#A855F7' }} />
                            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>Mileage</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 900, fontSize: '1.25rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', background: RUNNING_GRADIENT, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            {mileage ? mileage.toFixed(1) : '—'}
                            <Box component='span' sx={{ fontSize: '0.72rem', WebkitTextFillColor: theme.palette.text.secondary, ml: 0.5 }}>km/L</Box>
                        </Typography>
                        <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', mt: 0.3 }}>
                            {costPerKm ? `${formatCurrency(costPerKm)}/km · ${formatNumber(kmTraveled)} km run` : 'Add odometer + ₹/L'}
                        </Typography>
                    </Box>
                </Box>

                {/* Service reminder — ties maintenance logging to the compliance schedule */}
                {serviceText && (
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, px: 1.75, py: 1, borderRadius: '12px', bgcolor: `${svcColor}14`, border: `1px solid ${svcColor}40` }}>
                        <EventRepeatIcon sx={{ fontSize: 17, color: svcColor }} />
                        <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: svcColor }}>Next service {serviceText}</Typography>
                        <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary' }}>· {formatDate(vehicle.serviceDate ?? undefined)}</Typography>
                    </Box>
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
                        onClick={() => onRequestLog(vehicle.id!)}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px', px: 2.5, boxShadow: 'none', '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.28)' } }}
                    >
                        Log Entry
                    </Button>
                </Box>
            </Box>

            {/* ── Scrollable full history for this vehicle ── */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 1, md: 2 }, py: 2 }}>
                <ActivityTable
                    log={log}
                    showVehicle={false}
                    onDelete={onRequestDelete}
                    emptyText='No fuel or maintenance logged for this vehicle yet.'
                />
            </Box>
        </Drawer>
    );
};

export default VehicleDetailDrawer;
