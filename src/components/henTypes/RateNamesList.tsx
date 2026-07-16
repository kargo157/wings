import { type FC, useMemo, useState } from 'react';
import {
    Autocomplete,
    Box,
    Button,
    TextField,
    Stack,
    Chip,
    Typography,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useGetApiRateNames } from '../../api/generated/rates/rates';

interface RateNamesListProps {
    rates: string[];
    onRatesChange: (rates: string[]) => void;
}

const RateNamesList: FC<RateNamesListProps> = ({ rates, onRatesChange }) => {
    const [newRate, setNewRate] = useState('');
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editValue, setEditValue] = useState('');
    const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

    // Every rate name ever used (registry, auto-synced on hen type save) —
    // suggested here so the same spelling is reused across hen types
    const { data: rateNamesData } = useGetApiRateNames();
    const suggestions = useMemo(() => {
        const used = new Set(rates.map(r => r.toLowerCase()));
        return (rateNamesData?.data ?? [])
            .map(r => r.name ?? '')
            .filter(name => name && !used.has(name.toLowerCase()));
    }, [rateNamesData, rates]);

    const hasRate = (name: string) => rates.some(r => r.toLowerCase() === name.toLowerCase());

    const addRate = (value: string) => {
        const trimmed = value.trim();
        if (trimmed && !hasRate(trimmed)) {
            onRatesChange([...rates, trimmed]);
            setNewRate('');
        }
    };

    const handleAddRate = () => addRate(newRate);

    const handleDeleteRate = (index: number) => {
        setDeletingIndex(index);
    };

    const handleConfirmDelete = () => {
        if (deletingIndex !== null) {
            onRatesChange(rates.filter((_, i) => i !== deletingIndex));
            setDeletingIndex(null);
        }
    };

    const handleCancelDelete = () => {
        setDeletingIndex(null);
    };

    const handleStartEdit = (index: number) => {
        setEditingIndex(index);
        setEditValue(rates[index]);
    };

    const handleSaveEdit = (index: number) => {
        if (editValue.trim() && !rates.some((r, i) => i !== index && r === editValue.trim())) {
            const updated = [...rates];
            updated[index] = editValue.trim();
            onRatesChange(updated);
            setEditingIndex(null);
            setEditValue('');
        }
    };

    const handleCancelEdit = () => {
        setEditingIndex(null);
        setEditValue('');
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (editingIndex !== null) {
                handleSaveEdit(editingIndex);
            } else {
                handleAddRate();
            }
        } else if (e.key === 'Escape') {
            if (editingIndex !== null) {
                handleCancelEdit();
            }
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Rate Names
            </Typography>

            <Stack direction='row' spacing={1}>
                {editingIndex !== null ? (
                    <TextField
                        size='small'
                        placeholder='Edit rate name'
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        fullWidth
                        sx={{ flex: 1 }}
                    />
                ) : (
                    <Autocomplete
                        freeSolo
                        options={suggestions}
                        inputValue={newRate}
                        onInputChange={(_, value, reason) => setNewRate(reason === 'reset' ? '' : value)}
                        onChange={(_, value) => {
                            if (typeof value === 'string') { addRate(value); }
                        }}
                        size='small'
                        fullWidth
                        sx={{ flex: 1 }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                placeholder='Enter or pick a rate name'
                                onKeyPress={handleKeyPress}
                            />
                        )}
                    />
                )}
                {editingIndex !== null ? (
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title='Save'>
                            <IconButton
                                size='small'
                                onClick={() => handleSaveEdit(editingIndex)}
                                disabled={!editValue.trim()}
                                color='success'
                            >
                                <CheckIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Cancel'>
                            <IconButton
                                size='small'
                                onClick={handleCancelEdit}
                                color='error'
                            >
                                <CloseIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ) : (
                    <Button
                        variant='outlined'
                        startIcon={<AddIcon />}
                        onClick={handleAddRate}
                        disabled={!newRate.trim() || hasRate(newRate)}
                        sx={{ whiteSpace: 'nowrap' }}
                    >
                        Add
                    </Button>
                )}
            </Stack>

            <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                {rates.length > 0 ? (
                    rates.map((rate, index) => (
                        editingIndex === index ? (
                            <Box
                                key={`${rate}-${index}-edit`}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    bgcolor: 'action.hover',
                                    px: 1,
                                    py: 0.5,
                                    borderRadius: 1,
                                    border: '1px solid',
                                    borderColor: 'primary.main',
                                }}
                            >
                                <TextField
                                    size='small'
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    autoFocus
                                    sx={{ width: 100 }}
                                />
                                <Tooltip title='Save'>
                                    <IconButton
                                        size='small'
                                        onClick={() => handleSaveEdit(index)}
                                        disabled={!editValue.trim()}
                                        color='success'
                                    >
                                        <CheckIcon fontSize='small' />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title='Cancel'>
                                    <IconButton
                                        size='small'
                                        onClick={handleCancelEdit}
                                        color='error'
                                    >
                                        <CloseIcon fontSize='small' />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        ) : (
                            <Box
                                key={`${rate}-${index}`}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.25,
                                }}
                            >
                                <Chip
                                    label={rate}
                                    onDelete={() => handleDeleteRate(index)}
                                    variant='outlined'
                                    size='medium'
                                    deleteIcon={<DeleteIcon />}
                                    sx={{
                                        fontWeight: 500,
                                        '& .MuiChip-deleteIcon': {
                                            cursor: 'pointer',
                                            '&:hover': {
                                                color: 'error.main',
                                            },
                                        },
                                    }}
                                />
                                <Tooltip title='Edit'>
                                    <IconButton
                                        size='small'
                                        onClick={() => handleStartEdit(index)}
                                        sx={{ ml: -0.5 }}
                                    >
                                        <EditIcon fontSize='small' />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        )
                    ))
                ) : (
                    <Typography variant='caption' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                        No rates added yet
                    </Typography>
                )}
            </Stack>

            <Dialog open={deletingIndex !== null} onClose={handleCancelDelete}>
                <DialogTitle>Delete Rate?</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete <strong>{deletingIndex !== null ? rates[deletingIndex] : ''}</strong>?
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete}>Cancel</Button>
                    <Button onClick={handleConfirmDelete} color='error' variant='contained'>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default RateNamesList;
