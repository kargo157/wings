import { type FC, useState, useEffect } from 'react';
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
    IconButton,
    Tooltip,
    Paper,
    Typography,
    MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { DatePicker } from '@mui/x-date-pickers';
import { usePostApiRates } from '../../api/generated/rates/rates';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { RateDetailInput } from '../../api/generated/models';
import { format } from 'date-fns';

interface AddRateProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface RateDetailWithRates extends RateDetailInput {
    vencob?: number;
    ctbta?: number;
    cpwa?: number;
}

interface RateForm {
    date: Date;
    rateDetails: RateDetailWithRates[];
}

const AddRate: FC<AddRateProps> = ({ open, onClose, onSuccess }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { data: henTypesResponse, isLoading: isLoadingHenTypes } = useGetApiHenTypes();
    const henTypes = henTypesResponse?.data || [];

    const [formData, setFormData] = useState<RateForm>({
        date: new Date(),
        rateDetails: [],
    });

    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    const { mutate: createRate, isPending, error: apiError } = usePostApiRates();

    useEffect(() => {
        if (open && henTypes.length > 0 && formData.rateDetails.length === 0) {
            const defaultDetails = henTypes.map((henType) => ({
                henTypeId: henType.id || 0,
                tentativeRate: 0,
                avgWeightPerHen: 0,
                vencob: undefined,
                ctbta: undefined,
                cpwa: undefined,
            }));

            setFormData((prev) => ({
                ...prev,
                rateDetails: defaultDetails,
            }));
        }
    }, [open, henTypes]);

    const EXCLUDED_RATE_KEYS = new Set(['tentative price', 'tentative rate', 'tentativerate', 'tentativeprice']);

    // Normalized to lowercase so keys match the RateDetail fields (vencob/ctbta/cpwa)
    // regardless of how they are cased in henType.rates (e.g. "CTBTA").
    const getHenTypeRates = (henTypeId: number): string[] => {
        const henType = henTypes.find((h) => h.id === henTypeId);
        return (henType?.rates || [])
            .map((r) => r.toLowerCase())
            .filter((r) => !EXCLUDED_RATE_KEYS.has(r));
    };

    const RATE_FIELD_LABELS: Record<string, string> = {
        vencob: 'VENCOB (₹)',
        ctbta: 'CTBTA (₹)',
        cpwa: 'CPWA (₹)',
    };

    const getRateFieldLabel = (rateKey: string): string =>
        RATE_FIELD_LABELS[rateKey.toLowerCase()] || rateKey.toUpperCase();

    const validateForm = () => {
        const newErrors: Partial<Record<string, string>> = {};

        if (!formData.date) {
            newErrors.date = 'Date is required';
        }

        if (!formData.rateDetails || formData.rateDetails.length === 0) {
            newErrors.rateDetails = 'At least one rate detail is required';
        }

        formData.rateDetails?.forEach((detail, index) => {
            if (!detail.henTypeId || detail.henTypeId === 0) {
                newErrors[`detail_${index}_henTypeId`] = 'Hen type is required';
            }
            if (detail.tentativeRate === undefined || detail.tentativeRate === null || detail.tentativeRate < 0) {
                newErrors[`detail_${index}_tentativeRate`] = 'Tentative rate is required';
            }
            if (detail.avgWeightPerHen === undefined || detail.avgWeightPerHen === null || detail.avgWeightPerHen < 0) {
                newErrors[`detail_${index}_avgWeightPerHen`] = 'Avg weight is required';
            }
            getHenTypeRates(detail.henTypeId || 0).forEach((rateKey) => {
                const val = detail[rateKey as keyof RateDetailWithRates] as number | undefined;
                if (val === undefined || val === null || val < 0) {
                    newErrors[`detail_${index}_${rateKey}`] = `${getRateFieldLabel(rateKey)} is required`;
                }
            });
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            const cleanedRateDetails = formData.rateDetails.map((detail) => {
                const henTypeRates = getHenTypeRates(detail.henTypeId || 0);
                return {
                    henTypeId: detail.henTypeId,
                    tentativeRate: detail.tentativeRate,
                    avgWeightPerHen: detail.avgWeightPerHen,
                    vencob: henTypeRates.includes('vencob') ? (detail.vencob ?? null) : null,
                    ctbta: henTypeRates.includes('ctbta') ? (detail.ctbta ?? null) : null,
                    cpwa: henTypeRates.includes('cpwa') ? (detail.cpwa ?? null) : null,
                };
            });

            createRate(
                {
                    data: {
                        date: format(formData.date, 'yyyy-MM-dd'),
                        rateDetails: cleanedRateDetails,
                    },
                },
                {
                    onSuccess: () => {
                        handleClose();
                        onSuccess();
                    },
                },
            );
        }
    };

    const handleClose = () => {
        setFormData({
            date: new Date(),
            rateDetails: [],
        });
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof RateForm, value: string | number | undefined | Date) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const handleAddDetail = () => {
        setFormData((prev) => ({
            ...prev,
            rateDetails: [
                ...prev.rateDetails,
                {
                    henTypeId: 0,
                    tentativeRate: 0,
                    avgWeightPerHen: 0,
                    vencob: undefined,
                    ctbta: undefined,
                    cpwa: undefined,
                },
            ],
        }));
    };

    const handleUpdateDetail = (index: number, field: keyof RateDetailWithRates, value: string | number | undefined) => {
        setFormData((prev) => {
            const newDetails = [...prev.rateDetails];
            const numValue = typeof value === 'string' ? (value ? parseFloat(value) : undefined) : value;
            newDetails[index] = { ...newDetails[index], [field]: numValue };
            return { ...prev, rateDetails: newDetails };
        });
        setErrors((prev) => ({
            ...prev,
            [`detail_${index}_${field}`]: '',
        }));
    };

    const handleRemoveDetail = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            rateDetails: prev.rateDetails.filter((_, i) => i !== index),
        }));
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600 }}>
                Add New Rate
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to create rate: {apiError.message}
                    </Alert>
                )}
                {!henTypes.length && !isLoadingHenTypes && (
                    <Alert severity='warning' sx={{ mb: 2 }}>
                        ⚠️ No hen types available. Please create hen types first.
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
                        value={formData.date}
                        onChange={(newValue) => handleChange('date', newValue || new Date())}
                        slotProps={{
                            textField: {
                                size: 'small',
                                fullWidth: true,
                                error: !!errors.date,
                                helperText: errors.date,
                            },
                        }}
                    />

                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                                Rate Details (Hen Types)
                            </Typography>
                            <Tooltip title='Add rate detail'>
                                <IconButton size='small' onClick={handleAddDetail} color='primary' disabled={henTypes.length === 0 || isLoadingHenTypes}>
                                    <AddIcon fontSize='small' />
                                </IconButton>
                            </Tooltip>
                        </Box>
                        {errors.rateDetails && (
                            <Alert severity='error' sx={{ mb: 1 }}>
                                {errors.rateDetails}
                            </Alert>
                        )}
                        <Stack spacing={1.5}>
                            {formData.rateDetails.map((detail, index) => (
                                <Paper key={index} sx={{ p: 1.5, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Typography variant='caption' sx={{ fontWeight: 600 }}>
                                                Detail {index + 1} {detail.henTypeId ? `- ${henTypes.find(h => h.id === detail.henTypeId)?.name || ''}` : ''}
                                            </Typography>
                                            <IconButton
                                                size='small'
                                                onClick={() => handleRemoveDetail(index)}
                                                color='error'
                                            >
                                                <DeleteIcon fontSize='small' />
                                            </IconButton>
                                        </Box>
                                        <TextField
                                            fullWidth
                                            select
                                            label='Hen Type'
                                            value={detail.henTypeId || ''}
                                            onChange={(e) => handleUpdateDetail(index, 'henTypeId', e.target.value ? parseInt(e.target.value) : undefined)}
                                            error={!!errors[`detail_${index}_henTypeId`]}
                                            helperText={errors[`detail_${index}_henTypeId`] || (isLoadingHenTypes ? 'Loading...' : 'Select a hen type')}
                                            disabled={isLoadingHenTypes}
                                            size='small'
                                        >
                                            <MenuItem value=''>
                                                <em>-- Select Hen Type --</em>
                                            </MenuItem>
                                            {henTypes.map((ht) => (
                                                <MenuItem key={ht.id} value={ht.id}>
                                                    {ht.name} ({ht.code})
                                                </MenuItem>
                                            ))}
                                            {!isLoadingHenTypes && henTypes.length === 0 && (
                                                <MenuItem disabled>
                                                    <em>No hen types available</em>
                                                </MenuItem>
                                            )}
                                        </TextField>
                                        <TextField
                                            fullWidth
                                            label='Tentative Rate (₹)'
                                            type='number'
                                            value={detail.tentativeRate || ''}
                                            onChange={(e) =>
                                                handleUpdateDetail(index, 'tentativeRate', e.target.value ? parseFloat(e.target.value) : undefined)
                                            }
                                            inputProps={{ step: '0.01', min: '0' }}
                                            error={!!errors[`detail_${index}_tentativeRate`]}
                                            helperText={errors[`detail_${index}_tentativeRate`]}
                                            size='small'
                                        />
                                        {getHenTypeRates(detail.henTypeId || 0).length > 0 && (
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                {getHenTypeRates(detail.henTypeId || 0).map((rateKey) => (
                                                    <TextField
                                                        key={rateKey}
                                                        fullWidth
                                                        label={getRateFieldLabel(rateKey)}
                                                        type='number'
                                                        value={detail[rateKey as keyof RateDetailWithRates] !== undefined ? detail[rateKey as keyof RateDetailWithRates] : ''}
                                                        onChange={(e) =>
                                                            handleUpdateDetail(index, rateKey as keyof RateDetailWithRates, e.target.value ? parseFloat(e.target.value) : undefined)
                                                        }
                                                        inputProps={{ step: '0.01', min: '0' }}
                                                        error={!!errors[`detail_${index}_${rateKey}`]}
                                                        helperText={errors[`detail_${index}_${rateKey}`]}
                                                        size='small'
                                                    />
                                                ))}
                                            </Box>
                                        )}
                                        <TextField
                                            fullWidth
                                            label='Avg Weight Per Hen (kg)'
                                            type='number'
                                            value={detail.avgWeightPerHen || ''}
                                            onChange={(e) =>
                                                handleUpdateDetail(index, 'avgWeightPerHen', e.target.value ? parseFloat(e.target.value) : undefined)
                                            }
                                            inputProps={{ step: '0.01', min: '0' }}
                                            error={!!errors[`detail_${index}_avgWeightPerHen`]}
                                            helperText={errors[`detail_${index}_avgWeightPerHen`]}
                                            size='small'
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                        </Stack>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Cancel
                </Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending || henTypes.length === 0 || isLoadingHenTypes} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {isPending ? 'Adding...' : 'Add Rate'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddRate;
