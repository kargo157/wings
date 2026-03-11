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
import type { VehicleMaintenanceItem } from '../../api/generated/models';

interface MaintenanceTableProps {
    records: VehicleMaintenanceItem[];
    onRecordsChange: (records: VehicleMaintenanceItem[]) => void;
}

export default function MaintenanceTable({ records, onRecordsChange }: MaintenanceTableProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [formData, setFormData] = useState<VehicleMaintenanceItem>({
        date: '',
        price: 0,
        details: '',
    });

    const handleAddRecord = () => {
        if (formData.date && formData.price !== undefined) {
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
        setFormData({ date: '', price: 0, details: '' });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'price' ? (value === '' ? 0 : parseFloat(value) || 0) : value,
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

    const formatPrice = (price?: number) => {
        if (price === undefined) return '-';
        return `₹${price.toFixed(2)}`;
    };

    const totalCost = records.reduce((sum, record) => sum + (record.price || 0), 0);

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Maintenance Records</span>
                <Button
                    variant='outlined'
                    size='small'
                    startIcon={<AddIcon />}
                    onClick={handleOpenDialog}
                >
                    Add Record
                </Button>
            </Box>

            {records && records.length > 0 ? (
                <>
                    <TableContainer component={Paper} variant='outlined'>
                        <Table size='small'>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell align='right'>Price</TableCell>
                                    <TableCell>Details</TableCell>
                                    <TableCell align='center' width={80}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {records.map((record, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{formatDate(record.date)}</TableCell>
                                        <TableCell align='right'>{formatPrice(record.price)}</TableCell>
                                        <TableCell>{record.details || '-'}</TableCell>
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
                                    <TableCell colSpan={1} sx={{ fontWeight: 600 }}>
                                        Total Cost
                                    </TableCell>
                                    <TableCell align='right' sx={{ fontWeight: 600, color: '#d32f2f' }}>
                                        {formatPrice(totalCost)}
                                    </TableCell>
                                    <TableCell colSpan={2} />
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            ) : (
                <Paper variant='outlined' sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                    No maintenance records yet
                </Paper>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth='sm' fullWidth>
                <DialogTitle>
                    {editIndex !== null ? 'Edit Maintenance Record' : 'Add Maintenance Record'}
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
                            label='Price (₹)'
                            name='price'
                            type='number'
                            value={formData.price || 0}
                            onChange={handleInputChange}
                            inputProps={{ step: '0.01', min: '0' }}
                            required
                        />
                        <TextField
                            fullWidth
                            label='Details (Optional)'
                            name='details'
                            multiline
                            rows={3}
                            value={formData.details || ''}
                            onChange={handleInputChange}
                            placeholder='e.g., Oil change and filter replacement'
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
