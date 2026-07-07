import { type FC, useState } from 'react';
import {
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

interface RateNamesListProps {
    rates: string[];
    onRatesChange: (rates: string[]) => void;
}

const RateNamesList: FC<RateNamesListProps> = ({ rates, onRatesChange }) => {
    const [newRate, setNewRate] = useState('');
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editValue, setEditValue] = useState('');
    const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

    const handleAddRate = () => {
        if (newRate.trim() && !rates.includes(newRate.trim())) {
            onRatesChange([...rates, newRate.trim()]);
            setNewRate('');
        }
    };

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
                <TextField
                    size='small'
                    placeholder={editingIndex !== null ? 'Edit rate name' : 'Enter rate name'}
                    value={editingIndex !== null ? editValue : newRate}
                    onChange={(e) => (editingIndex !== null ? setEditValue(e.target.value) : setNewRate(e.target.value))}
                    onKeyPress={handleKeyPress}
                    fullWidth
                    sx={{ flex: 1 }}
                />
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
                        disabled={!newRate.trim() || rates.includes(newRate.trim())}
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
