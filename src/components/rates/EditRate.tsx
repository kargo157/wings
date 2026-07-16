import { type FC, useState, useEffect, useCallback } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Alert,
    useTheme,
    useMediaQuery,
    Stack,
    Paper,
    Typography,
    Chip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { usePutApiRatesId, useGetApiRateNames } from '../../api/generated/rates/rates';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { Rate, RateDetailInput } from '../../api/generated/models';
import { format } from 'date-fns';
import { henTypeColor } from './henTypeColors';

interface EditRateProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    rate: Rate;
}

// Values entered per hen type, keyed by rate name (kept as strings while editing)
type ValuesByHenType = Record<number, Record<string, string>>;

const EditRate: FC<EditRateProps> = ({ open, onClose, onSuccess, rate }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { data: henTypesResponse, isLoading: isLoadingHenTypes } = useGetApiHenTypes();
    const henTypes = henTypesResponse?.data || [];

    const [date, setDate] = useState<Date>(rate.date ? new Date(rate.date) : new Date());
    const [values, setValues] = useState<ValuesByHenType>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { mutate: updateRate, isPending, error: apiError } = usePutApiRatesId();
    const { data: rateNamesData } = useGetApiRateNames();

    // Seed inputs from the rate's stored values. Rows saved before a rename
    // keep the old key, so map each stored key to its current registry name —
    // that's what the form fields (driven by henType.rates) are keyed by.
    const initializeValues = useCallback((): ValuesByHenType => {
        const registry = rateNamesData?.data ?? [];
        const canonicalName = (storedName: string): string => {
            const lower = storedName.toLowerCase();
            const entry = registry.find((r) =>
                (r.name ?? '').toLowerCase() === lower ||
                (r.aliases ?? []).some((a) => a.toLowerCase() === lower));
            return entry?.name ?? storedName;
        };

        const initial: ValuesByHenType = {};
        (rate.rateDetails || []).forEach((detail) => {
            if (!detail.henTypeId) { return; }
            const entered: Record<string, string> = {};
            Object.entries(detail.values || {}).forEach(([rateName, value]) => {
                if (value !== null && value !== undefined) {
                    entered[canonicalName(rateName)] = String(value);
                }
            });
            initial[detail.henTypeId] = entered;
        });
        return initial;
    }, [rate, rateNamesData]);

    useEffect(() => {
        if (open) {
            setDate(rate.date ? new Date(rate.date) : new Date());
            setValues(initializeValues());
            setErrors({});
        }
    }, [open, rate, initializeValues]);

    const getRateNames = (henTypeRates?: string[]): string[] =>
        Array.isArray(henTypeRates) ? henTypeRates : [];

    const handleValueChange = (henTypeId: number, rateName: string, value: string) => {
        setValues((prev) => ({
            ...prev,
            [henTypeId]: { ...prev[henTypeId], [rateName]: value },
        }));
        if (errors[`${henTypeId}_${rateName}`]) {
            setErrors((prev) => ({ ...prev, [`${henTypeId}_${rateName}`]: '' }));
        }
    };

    // Hen types with no values entered are skipped; empty inputs are omitted
    const buildRateDetails = (): RateDetailInput[] => {
        const details: RateDetailInput[] = [];
        henTypes.forEach((henType) => {
            if (!henType.id) { return; }
            const entered = values[henType.id] || {};
            const cleaned: Record<string, number> = {};
            getRateNames(henType.rates).forEach((rateName) => {
                const raw = entered[rateName];
                if (raw !== undefined && raw !== '') {
                    cleaned[rateName] = parseFloat(raw);
                }
            });
            if (Object.keys(cleaned).length > 0) {
                details.push({ henTypeId: henType.id, values: cleaned });
            }
        });
        return details;
    };

    const validateForm = (details: RateDetailInput[]) => {
        const newErrors: Record<string, string> = {};

        if (!date) {
            newErrors.date = 'Date is required';
        }
        if (details.length === 0) {
            newErrors.form = 'Enter at least one rate value';
        }
        details.forEach((detail) => {
            Object.entries(detail.values).forEach(([rateName, value]) => {
                if (value === null || Number.isNaN(value) || Number(value) < 0) {
                    newErrors[`${detail.henTypeId}_${rateName}`] = 'Enter a valid amount';
                }
            });
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        const rateDetails = buildRateDetails();
        if (validateForm(rateDetails) && rate.id) {
            updateRate(
                { id: rate.id, data: { date: format(date, 'yyyy-MM-dd'), rateDetails } },
                {
                    onSuccess: () => {
                        onSuccess();
                    },
                },
            );
        }
    };

    const handleClose = () => {
        setErrors({});
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600 }}>
                Edit Rate
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to update rate: {apiError.message}
                    </Alert>
                )}
                {errors.form && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        {errors.form}
                    </Alert>
                )}
                {isLoadingHenTypes && (
                    <Alert severity='info' sx={{ mb: 2 }}>
                        ⏳ Loading hen types...
                    </Alert>
                )}
                <Box component='form' sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <DatePicker
                        label='Date'
                        value={date}
                        onChange={(newValue) => setDate(newValue || new Date())}
                        slotProps={{
                            textField: {
                                size: 'small',
                                fullWidth: true,
                                error: !!errors.date,
                                helperText: errors.date,
                            },
                        }}
                    />

                    <Stack spacing={1.5}>
                        {henTypes.map((henType, henTypeIndex) => (
                            <Paper
                                key={henType.id}
                                elevation={0}
                                sx={{
                                    p: 1.5,
                                    bgcolor: 'action.hover',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderLeft: `3px solid ${henTypeColor(henTypeIndex)}`,
                                    borderRadius: 2,
                                }}
                            >
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: henTypeColor(henTypeIndex) }} />
                                        <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                            {henType.name}
                                        </Typography>
                                        <Chip label={henType.code} size='small' variant='outlined' sx={{ height: 20, fontSize: '0.65rem' }} />
                                    </Box>
                                    {getRateNames(henType.rates).map((rateName) => (
                                        <TextField
                                            key={rateName}
                                            fullWidth
                                            label={`${rateName} (₹)`}
                                            type='number'
                                            value={values[henType.id || 0]?.[rateName] ?? ''}
                                            onChange={(e) =>
                                                handleValueChange(henType.id || 0, rateName, e.target.value)
                                            }
                                            inputProps={{ step: '0.01', min: '0' }}
                                            error={!!errors[`${henType.id}_${rateName}`]}
                                            helperText={errors[`${henType.id}_${rateName}`]}
                                            size='small'
                                        />
                                    ))}
                                </Stack>
                            </Paper>
                        ))}
                    </Stack>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    disabled={isPending || isLoadingHenTypes}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                    {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditRate;
