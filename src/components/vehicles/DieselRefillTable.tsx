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
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import type { VehicleDieselItem } from '../../api/generated/models';

interface DieselRefillTableProps {
    records: VehicleDieselItem[];
    onRecordsChange: (records: VehicleDieselItem[]) => void;
}

export default function DieselRefillTable({ records, onRecordsChange }: DieselRefillTableProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [formData, setFormData] = useState<VehicleDieselItem>({
        date: '',
        amount: 0,
    });

    const handleAddRecord = () => {
        if (formData.date && formData.amount) {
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
        setFormData({ date: '', amount: 0 });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'amount' ? (value === '' ? 0 : parseFloat(value) || 0) : value,
        }));
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const totalLiters = records.reduce((sum, record) => sum + (record.amount || 0), 0);
    // Assuming diesel costs ₹100 per liter (can be made configurable)
    const totalCost = totalLiters * 100;

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Diesel Refills</span>
                <Button
                    variant='outlined'
                    size='small'
                    startIcon={<AddIcon />}
                    onClick={handleOpenDialog}
                >
                    Add Refill
                </Button>
            </Box>

            {records && records.length > 0 ? (
                <>
                    <TableContainer component={Paper} variant='outlined' sx={{ mb: 2 }}>
                        <Table size='small'>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell align='right'>Amount (Liters)</TableCell>
                                    <TableCell align='center' width={80}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {records.map((record, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{formatDate(record.date)}</TableCell>
                                        <TableCell align='right'>{record.amount?.toFixed(2) || '0.00'} L</TableCell>
                                        <TableCell align='center'>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    color='primary'
                                                    onClick={() => handleEditRecord(index)}
                                                >
                                                    <EditIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    color='error'
                                                    onClick={() => handleDeleteRecord(index)}
                                                >
                                                    <DeleteIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow sx={{ backgroundColor: '#f9f9f9', fontWeight: 600 }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Total</TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600 }}>
                                        {totalLiters.toFixed(2)} L
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Cost Summary Card */}
                    <Paper
                        variant='outlined'
                        sx={{
                            p: 2,
                            backgroundColor: '#f5f5f5',
                            border: '1px solid #e0e0e0',
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600 }}>Estimated Cost (₹100/L)</span>
                            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#d32f2f' }}>
                                ₹{totalCost.toFixed(2)}
                            </span>
                        </Box>
                    </Paper>
                </>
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
                            label='Date'
                            name='date'
                            type='datetime-local'
                            value={formData.date || ''}
                            onChange={handleInputChange}
                            InputLabelProps={{ shrink: true }}
                            required
                        />
                        <TextField
                            fullWidth
                            label='Amount (Liters)'
                            name='amount'
                            type='number'
                            value={formData.amount || 0}
                            onChange={handleInputChange}
                            inputProps={{ step: '0.1', min: '0' }}
                            required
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
