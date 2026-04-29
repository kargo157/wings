import { useState, useEffect } from 'react';
import {
    Box,
    Stack,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    IconButton,
    Typography,
    Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

const INDIAN_STATES = [
    'AP', 'AR', 'AS', 'BR', 'CG', 'CH', 'CT', 'DL', 'GA', 'GJ', 'HR', 'HP', 'JK', 'JH',
    'KA', 'KL', 'MP', 'MH', 'MN', 'ML', 'MZ', 'OD', 'OR', 'PB', 'RJ', 'SK', 'TN', 'TR', 'UP', 'UT', 'WB',
];

interface PermitExpiryByStateProps {
    permitByState?: string | null;
    onPermitChange: (permitByState: string | undefined) => void;
}

export default function PermitExpiryByState({ permitByState, onPermitChange }: PermitExpiryByStateProps) {
    const [selectedState, setSelectedState] = useState('');
    const [permitDate, setPermitDate] = useState('');
    const [editingState, setEditingState] = useState<string | null>(null);
    const [editDate, setEditDate] = useState('');

    // Reset form when component mounts or permitByState changes
    useEffect(() => {
        setSelectedState('');
        setPermitDate('');
    }, [permitByState]);

    const getPermitByStateObj = (): Record<string, string> => {
        if (!permitByState) {return {};}
        // If permitByState is already an object (from API response), return it directly
        if (typeof permitByState === 'object') {
            return permitByState as Record<string, string>;
        }
        // Otherwise, try to parse it as a JSON string
        try {
            return JSON.parse(permitByState);
        } catch {
            return {};
        }
    };

    const handleAddPermitState = () => {
        if (!selectedState || !permitDate) {return;}

        const permitByStateObj = getPermitByStateObj();
        permitByStateObj[selectedState] = permitDate;

        onPermitChange(JSON.stringify(permitByStateObj));
        setSelectedState('');
        setPermitDate('');
    };

    const handleRemovePermitState = (state: string) => {
        const permitByStateObj = getPermitByStateObj();
        delete permitByStateObj[state];

        onPermitChange(Object.keys(permitByStateObj).length > 0 ? JSON.stringify(permitByStateObj) : undefined);
    };

    const handleEditPermitState = (state: string) => {
        setEditingState(state);
        setEditDate(formatDateToInput(getPermitByStateObj()[state]));
    };

    const handleUpdatePermitState = () => {
        if (!editingState || !editDate) {return;}

        const permitByStateObj = getPermitByStateObj();
        permitByStateObj[editingState] = editDate;

        onPermitChange(JSON.stringify(permitByStateObj));
        setEditingState(null);
        setEditDate('');
    };

    const handleCancelEdit = () => {
        setEditingState(null);
        setEditDate('');
    };

    const formatDateToInput = (dateValue?: string | null): string => {
        if (!dateValue) {return '';}
        const date = new Date(dateValue);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const addedStates = getPermitByStateObj();
    const usedStates = Object.keys(addedStates);

    return (
        <Box sx={{ p: 2.5, bgcolor: 'rgba(99, 102, 241, 0.08)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>🗺️</span> Permit Expiry by State
            </Typography>

            {/* State Selection and Date Input */}
            <Stack spacing={2} sx={{ mb: usedStates.length > 0 ? 2.5 : 0 }}>
                {/* Show edit mode indicator */}
                {editingState && (
                    <Typography variant='caption' sx={{ color: 'info.main', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EditIcon fontSize='small' /> Editing {editingState}
                    </Typography>
                )}

                <FormControl fullWidth size='small' disabled={editingState !== null}>
                    <InputLabel>Select State</InputLabel>
                    <Select
                        value={editingState || selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        label='Select State'
                        MenuProps={{
                            PaperProps: {
                                sx: {
                                    maxHeight: 250,
                                },
                            },
                        }}
                    >
                        <MenuItem value=''>
                            <em>Choose a state...</em>
                        </MenuItem>
                        {INDIAN_STATES.map((state) => (
                            <MenuItem
                                key={state}
                                value={state}
                                disabled={editingState !== state && usedStates.includes(state)}
                            >
                                {state}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <TextField
                        fullWidth
                        label='Expiry Date'
                        type='date'
                        value={editingState ? editDate : permitDate}
                        onChange={(e) => editingState ? setEditDate(e.target.value) : setPermitDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size='small'
                    />
                    {!editingState ? (
                        <IconButton
                            onClick={handleAddPermitState}
                            disabled={!selectedState || !permitDate}
                            color='primary'
                            sx={{
                                minWidth: 'auto',
                                height: 40,
                                width: 40,
                                mt: 1,
                            }}
                            title='Add permit for selected state'
                        >
                            <AddIcon fontSize='small' />
                        </IconButton>
                    ) : (
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                            <IconButton
                                onClick={handleUpdatePermitState}
                                disabled={!editDate}
                                color='success'
                                size='small'
                                sx={{
                                    minWidth: 'auto',
                                    height: 40,
                                    width: 40,
                                }}
                                title='Save changes'
                            >
                                <CheckIcon fontSize='small' />
                            </IconButton>
                            <IconButton
                                onClick={handleCancelEdit}
                                color='error'
                                size='small'
                                sx={{
                                    minWidth: 'auto',
                                    height: 40,
                                    width: 40,
                                }}
                                title='Cancel edit'
                            >
                                <CloseIcon fontSize='small' />
                            </IconButton>
                        </Box>
                    )}
                </Box>
            </Stack>

            {/* Display Selected States */}
            {usedStates.length > 0 && (
                <Stack spacing={1.5} sx={{ mt: 2.5, pt: 2.5, borderTop: '1px solid rgba(99, 102, 241, 0.2)' }}>
                    <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>
                        ✓ Added States:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {usedStates.map((state) => (
                            <Chip
                                key={state}
                                label={`${state}: ${formatDateToInput(addedStates[state])}`}
                                onDelete={() => handleRemovePermitState(state)}
                                icon={<EditIcon />}
                                onClick={() => handleEditPermitState(state)}
                                color={editingState === state ? 'secondary' : 'primary'}
                                variant='filled'
                                size='small'
                                sx={{ fontWeight: 500, cursor: 'pointer' }}
                            />
                        ))}
                    </Box>
                </Stack>
            )}
        </Box>
    );
}
