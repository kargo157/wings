import { useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Paper,
    Stack,
    Typography,
    useTheme,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import type { VehicleDieselItem } from '../../api/generated/models';
import { formatDate } from '../../utils/formatters';

interface DieselRefillTableProps {
    records: VehicleDieselItem[];
    onRecordsChange: (records: VehicleDieselItem[]) => void;
}

export default function DieselRefillTable({ records, onRecordsChange }: DieselRefillTableProps) {
    const theme = useTheme();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [formData, setFormData] = useState<VehicleDieselItem>({
        date: '',
        amount: 0,
        amountPerLiter: undefined,
        vehicleKM: undefined,
    });

    const handleAddRecord = () => {
        if (formData.date && (formData.amount ?? 0) > 0) {
            if (editIndex !== null) {
                // Update existing record
                const updatedRecords = [...records];
                updatedRecords[editIndex] = { ...formData };
                onRecordsChange(updatedRecords);
            } else {
                // Add new record
                onRecordsChange([...records, { ...formData }]);
            }
            resetForm();
            setDialogOpen(false);
        }
    };

    const handleDeleteRecord = (index: number) => {
        onRecordsChange(records.filter((_, i) => i !== index));
    };

    const handleEditRecord = (index: number) => {
        setEditIndex(index);
        setFormData({ ...records[index] });
        setDialogOpen(true);
    };

    const handleOpenDialog = () => {
        resetForm();
        setEditIndex(null);
        setDialogOpen(true);
    };

    const resetForm = () => {
        setFormData({ date: '', amount: 0, amountPerLiter: undefined, vehicleKM: undefined });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const updated = {
                ...prev,
                [name]:
                    name === 'amount' || name === 'amountPerLiter' || name === 'vehicleKM'
                        ? (value === '' ? undefined : parseFloat(value) || undefined)
                        : value,
            };

            // Log calculation preview during input
            if (name === 'amount' || name === 'vehicleKM') {
                const amount = (name === 'amount' ? parseFloat(value) : prev.amount) || 0;
                const km = (name === 'vehicleKM' ? parseFloat(value) : prev.vehicleKM) || 0;
                if (amount > 0 && km > 0) {
                    console.log(`📊 Input Preview: ${amount.toFixed(2)} L @ ${km} KM = ${(km/amount).toFixed(2)} km/L`);
                }
            }

            return updated;
        });
    };

    // Calculate total amount paid (sum of cost field)
    const totalAmountPaid = records.reduce((sum, record) => sum + (record.amount || 0), 0);

    // Calculate total liters (where amount is total cost and amountPerLiter is price per liter)
    const totalLiters = records.reduce((sum, record) => {
        if (record.amount && record.amountPerLiter && record.amountPerLiter > 0) {
            return sum + (record.amount / record.amountPerLiter);
        }
        return sum;
    }, 0);

    // Calculate total KM traveled (max KM - min KM)
    const recordsWithKM = records.filter(r => r.vehicleKM !== undefined && r.vehicleKM !== null);
    let totalKMTraveled = 0;
    if (recordsWithKM.length >= 1) {
        const kmValues = recordsWithKM.map(r => r.vehicleKM || 0);
        const minKM = Math.min(...kmValues);
        const maxKM = Math.max(...kmValues);
        totalKMTraveled = maxKM - minKM;
    }

    // Calculate average mileage (KM per liter)
    const averageMileage = totalLiters > 0 && totalKMTraveled > 0
        ? totalKMTraveled / totalLiters
        : 0;

    // Calculate average amount per liter (weighted average cost per liter)
    const averageAmountPerLiter = totalLiters > 0 ? totalAmountPaid / totalLiters : 0;

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant='subtitle2' sx={{ fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box component='span' sx={{ fontSize: '1.2em' }}>⛽</Box> Diesel Refills
                </Typography>
                <Button
                    variant='outlined'
                    size='small'
                    startIcon={<AddIcon />}
                    onClick={handleOpenDialog}
                    sx={{ 
                        borderRadius: '10px',
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'rgba(99, 102, 241, 0.05)',
                        },
                    }}
                >
                    Add Refill
                </Button>
            </Box>

            {records.length > 0 ? (
                <TableContainer
                    component={Box}
                    sx={{
                        borderRadius: '16px',
                        overflow: 'hidden',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.3)' : 'rgba(255, 255, 255, 0.3)',
                        backdropFilter: 'blur(10px)',
                    }}
                >
                        <Table size='small'>
                            <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.02)' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Date</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 700, py: 1.5 }}>Total Amount Paid (₹)</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 700, py: 1.5 }}>₹/L</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 700, py: 1.5 }}>KM</TableCell>
                                    <TableCell align='center' width={100} sx={{ fontWeight: 700, py: 1.5 }}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {records.map((record, index) => (
                                    <TableRow
                                        key={index}
                                        sx={{
                                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
                                            transition: 'background-color 0.2s',
                                        }}
                                    >
                                        <TableCell sx={{ py: 1.5, color: 'text.secondary' }}>{formatDate(record.date)}</TableCell>
                                        <TableCell align='right' sx={{ py: 1.5, fontWeight: 600 }}>₹{record.amount?.toFixed(2) || '0.00'}</TableCell>
                                        <TableCell align='right' sx={{ py: 1.5, fontWeight: 600 }}>{record.amountPerLiter?.toFixed(2) || '-'}</TableCell>
                                        <TableCell align='right' sx={{ py: 1.5, fontWeight: 600 }}>{record.vehicleKM?.toFixed(0) || '-'}</TableCell>
                                        <TableCell align='center' sx={{ py: 1.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    sx={{ color: 'primary.main', mr: 1 }}
                                                    onClick={() => handleEditRecord(index)}
                                                >
                                                    <EditIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    sx={{ color: 'error.main' }}
                                                    onClick={() => handleDeleteRecord(index)}
                                                >
                                                    <DeleteIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow sx={{ bgcolor: 'rgba(99, 102, 241, 0.05)' }}>
                                    <TableCell sx={{ fontWeight: 800, py: 2 }}>Total Amount Paid</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 900, py: 2, color: 'primary.main', fontSize: '1rem' }}>
                                        ₹{totalAmountPaid.toFixed(2)}
                                    </TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell />
                                </TableRow>
                                <TableRow sx={{ bgcolor: 'rgba(99, 102, 241, 0.02)' }}>
                                    <TableCell sx={{ fontWeight: 800, py: 2 }}>Total Liters</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 900, py: 2, color: 'primary.main', fontSize: '1rem' }}>
                                        {totalLiters > 0 ? totalLiters.toFixed(2) : '-'} L
                                    </TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>
                                        {totalKMTraveled > 0 ? totalKMTraveled.toFixed(0) : '-'} KM
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                                <TableRow sx={{ bgcolor: 'rgba(99, 102, 241, 0.02)' }}>
                                    <TableCell sx={{ fontWeight: 800, py: 2 }}>📊 Mileage</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 900, py: 2, color: 'success.main', fontSize: '1rem' }}>
                                        {averageMileage > 0 ? averageMileage.toFixed(2) : '-'} km/L
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                                <TableRow sx={{ bgcolor: 'rgba(99, 102, 241, 0.02)' }}>
                                    <TableCell sx={{ fontWeight: 800, py: 2 }}>₹ Avg per Liter</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 900, py: 2, color: 'warning.main', fontSize: '1rem' }}>
                                        {averageAmountPerLiter > 0 ? averageAmountPerLiter.toFixed(2) : '-'} ₹/L
                                    </TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, py: 2, color: 'text.secondary' }}>-</TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableBody>
                        </Table>
                </TableContainer>
            ) : (
                <Paper variant='outlined' sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                    No diesel refills recorded yet
                </Paper>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth='sm' fullWidth>
                <DialogTitle>
                    {editIndex !== null ? 'Edit Diesel Refill' : 'Add Diesel Refill'}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label='Date & Time *'
                            name='date'
                            type='datetime-local'
                            value={formData.date || ''}
                            onChange={handleInputChange}
                            InputLabelProps={{ shrink: true }}
                            required
                        />
                        <TextField
                            fullWidth
                            label='Amount (Liters) *'
                            name='amount'
                            type='number'
                            value={formData.amount || 0}
                            onChange={handleInputChange}
                            inputProps={{ step: '0.1', min: '0' }}
                            required
                        />
                        <TextField
                            fullWidth
                            label='Price per Liter (₹/L)'
                            name='amountPerLiter'
                            type='number'
                            value={formData.amountPerLiter || ''}
                            onChange={handleInputChange}
                            inputProps={{ step: '0.5', min: '0' }}
                            placeholder='Optional'
                        />
                        <TextField
                            fullWidth
                            label='Vehicle KM'
                            name='vehicleKM'
                            type='number'
                            value={formData.vehicleKM || ''}
                            onChange={handleInputChange}
                            inputProps={{ step: '1', min: '0' }}
                            placeholder='Optional'
                        />

                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddRecord} variant='contained' color='primary'>
                        {editIndex !== null ? 'Update' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
