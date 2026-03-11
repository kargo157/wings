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
import AddIcon from '@mui/icons-material/Add';
import type { VehicleDieselItem } from '../../api/generated/models';

interface DieselRefillTableProps {
    records: VehicleDieselItem[];
    onRecordsChange: (records: VehicleDieselItem[]) => void;
}

export default function DieselRefillTable({ records, onRecordsChange }: DieselRefillTableProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [formData, setFormData] = useState<VehicleDieselItem>({
        date: '',
        amount: 0,
    });

    const handleAddRecord = () => {
        if (formData.date && formData.amount) {
            onRecordsChange([...records, { ...formData }]);
            setFormData({ date: '', amount: 0 });
            setDialogOpen(false);
        }
    };

    const handleDeleteRecord = (index: number) => {
        onRecordsChange(records.filter((_, i) => i !== index));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'amount' ? parseFloat(value) || 0 : value,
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

    const totalDiesel = records.reduce((sum, record) => sum + (record.amount || 0), 0);

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Diesel Refills</span>
                <Button
                    variant='outlined'
                    size='small'
                    startIcon={<AddIcon />}
                    onClick={() => setDialogOpen(true)}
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
                                    <TableCell align='center' width={50}>
                                        Action
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {records.map((record, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{formatDate(record.date)}</TableCell>
                                        <TableCell align='right'>{record.amount?.toFixed(2) || '0.00'} L</TableCell>
                                        <TableCell align='center'>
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
                                    <TableCell colSpan={1} sx={{ fontWeight: 600 }}>
                                        Total
                                    </TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600 }}>
                                        {totalDiesel.toFixed(2)} L
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            ) : (
                <Paper variant='outlined' sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                    No diesel refills recorded yet
                </Paper>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth='sm' fullWidth>
                <DialogTitle>Add Diesel Refill</DialogTitle>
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
                        />
                        <TextField
                            fullWidth
                            label='Amount (Liters)'
                            name='amount'
                            type='number'
                            value={formData.amount || 0}
                            onChange={handleInputChange}
                            inputProps={{ step: '0.1', min: '0' }}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddRecord} variant='contained' color='primary'>
                        Add
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
