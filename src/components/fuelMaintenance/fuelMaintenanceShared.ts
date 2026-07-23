import type { Vehicle } from '../../api/generated/models';

export type EntryType = 'Fuel' | 'Maintenance';

// ─── Two-tone system: every number reads as fuel money or repair money ──────────
export const FUEL = '#F59E0B';   // amber — diesel
export const MAINT = '#38BDF8';  // steel blue — repairs
export const RUNNING_GRADIENT = 'linear-gradient(90deg, #6366F1 0%, #A855F7 100%)';

/** Vehicle-status accent used for the row/drawer left border and status dot. */
export const statusHex = (status?: string): string =>
    status === 'Active' ? '#22C55E' : status === 'Maintenance' ? '#F59E0B' : status === 'Inactive' ? '#EF4444' : '#94A3B8';

export const formatCurrency = (value: number): string =>
    `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

export const formatNumber = (value: number, digits = 0): string =>
    (Number(value) || 0).toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Relative "3d ago" style label for the last-activity column. */
export const relativeDay = (iso?: string): string => {
    if (!iso) { return '—'; }
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) { return '—'; }
    const days = Math.floor((Date.now() - then) / 86_400_000);
    if (days <= 0) { return 'today'; }
    if (days === 1) { return 'yesterday'; }
    if (days < 30) { return `${days}d ago`; }
    if (days < 365) { return `${Math.floor(days / 30)}mo ago`; }
    return `${Math.floor(days / 365)}y ago`;
};

// ─── One flattened event for the unified activity log ───────────────────────────
export interface LogEvent {
    key: string;
    vehicleId: number;
    reg: string;
    type: EntryType;
    date?: string;
    amount: number;        // ₹ (fuel: amount paid, maintenance: price)
    details: string;
    km?: number | null;    // odometer reading (fuel only)
    liters?: number;       // derived (fuel only, when price/L present)
    idx: number;           // index within the vehicle's own diesel/maintenance array — for delete
}

export interface VehicleRollup {
    vehicleId: number;
    reg: string;
    status?: string;
    fuelSpend: number;
    maintSpend: number;
    total: number;
    liters: number;
    kmTraveled: number;
    mileage: number | null;    // km/L
    costPerKm: number | null;  // ₹/km (fuel + maintenance)
    lastActivity?: string;
    entries: number;
}

export interface FleetTotals {
    fuelSpend: number;
    maintSpend: number;
    total: number;
    liters: number;
    kmTraveled: number;
    mileage: number | null;
    costPerKm: number | null;
}

const inMonth = (iso: string | undefined, month: string): boolean =>
    month === '' ? true : (iso ?? '').slice(0, 7) === month;

/** Distinct YYYY-MM present across all fuel/maintenance entries, newest first. */
export const availableMonths = (vehicles: Vehicle[]): string[] => {
    const set = new Set<string>();
    for (const v of vehicles) {
        for (const d of v.diesel ?? []) { if (d.date) { set.add(d.date.slice(0, 7)); } }
        for (const m of v.maintenance ?? []) { if (m.date) { set.add(m.date.slice(0, 7)); } }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
};

export const monthLabel = (month: string): string => {
    if (!month) { return 'All time'; }
    const [y, m] = month.split('-');
    const d = new Date(Number(y), Number(m) - 1, 1);
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};

/** Flatten every entry into a single time-ordered log, honouring the active filters. */
export const buildLog = (vehicles: Vehicle[], vehicleId: number | '', month: string): LogEvent[] => {
    const events: LogEvent[] = [];
    for (const v of vehicles) {
        if (v.id === undefined) { continue; }
        if (vehicleId !== '' && v.id !== vehicleId) { continue; }
        const reg = v.registrationNumber ?? '—';

        (v.diesel ?? []).forEach((d, idx) => {
            if (!inMonth(d.date, month)) { return; }
            const liters = d.amount && d.amountPerLiter ? d.amount / d.amountPerLiter : undefined;
            events.push({
                key: `f-${v.id}-${idx}`,
                vehicleId: v.id!,
                reg,
                type: 'Fuel',
                date: d.date,
                amount: Number(d.amount) || 0,
                details: liters ? `${liters.toFixed(1)} L @ ₹${d.amountPerLiter}/L` : 'Fuel refill',
                km: d.vehicleKM ?? null,
                liters,
                idx,
            });
        });

        (v.maintenance ?? []).forEach((m, idx) => {
            if (!inMonth(m.date, month)) { return; }
            events.push({
                key: `m-${v.id}-${idx}`,
                vehicleId: v.id!,
                reg,
                type: 'Maintenance',
                date: m.date,
                amount: Number(m.price) || 0,
                details: m.details || 'Maintenance',
                idx,
            });
        });
    }
    return events.sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime());
};

/** Per-vehicle running-cost rollup for the active month filter. */
export const buildRollups = (vehicles: Vehicle[], month: string): VehicleRollup[] => {
    const rollups: VehicleRollup[] = [];
    for (const v of vehicles) {
        if (v.id === undefined) { continue; }
        const diesel = (v.diesel ?? []).filter((d) => inMonth(d.date, month));
        const maint = (v.maintenance ?? []).filter((m) => inMonth(m.date, month));
        if (diesel.length === 0 && maint.length === 0) { continue; }

        const fuelSpend = diesel.reduce((s, d) => s + (Number(d.amount) || 0), 0);
        const maintSpend = maint.reduce((s, m) => s + (Number(m.price) || 0), 0);
        const liters = diesel.reduce((s, d) => (d.amount && d.amountPerLiter ? s + d.amount / d.amountPerLiter : s), 0);

        const odo = diesel.map((d) => d.vehicleKM).filter((k): k is number => typeof k === 'number' && k > 0);
        const kmTraveled = odo.length >= 2 ? Math.max(...odo) - Math.min(...odo) : 0;

        const dates = [...diesel.map((d) => d.date), ...maint.map((m) => m.date)].filter(Boolean) as string[];
        const lastActivity = dates.sort((a, b) => b.localeCompare(a))[0];

        const total = fuelSpend + maintSpend;
        rollups.push({
            vehicleId: v.id,
            reg: v.registrationNumber ?? '—',
            status: v.status,
            fuelSpend,
            maintSpend,
            total,
            liters,
            kmTraveled,
            mileage: liters > 0 && kmTraveled > 0 ? kmTraveled / liters : null,
            costPerKm: kmTraveled > 0 ? total / kmTraveled : null,
            lastActivity,
            entries: diesel.length + maint.length,
        });
    }
    return rollups.sort((a, b) => b.total - a.total);
};

export const buildFleetTotals = (rollups: VehicleRollup[]): FleetTotals => {
    const t = rollups.reduce(
        (acc, r) => {
            acc.fuelSpend += r.fuelSpend;
            acc.maintSpend += r.maintSpend;
            acc.liters += r.liters;
            acc.kmTraveled += r.kmTraveled;
            return acc;
        },
        { fuelSpend: 0, maintSpend: 0, liters: 0, kmTraveled: 0 },
    );
    const total = t.fuelSpend + t.maintSpend;
    return {
        ...t,
        total,
        mileage: t.liters > 0 && t.kmTraveled > 0 ? t.kmTraveled / t.liters : null,
        costPerKm: t.kmTraveled > 0 ? total / t.kmTraveled : null,
    };
};
