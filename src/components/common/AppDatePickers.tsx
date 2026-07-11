import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { format, isValid, parseISO } from 'date-fns';
import type { SxProps, Theme } from '@mui/material';

interface AppPickerProps {
    label: string;
    /** ISO string: 'yyyy-MM-dd' for date, "yyyy-MM-dd'T'HH:mm" for datetime. Empty string = no value. */
    value?: string | null;
    /** Receives the new ISO string, or '' when cleared/invalid. */
    onChange: (value: string) => void;
    required?: boolean;
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    sx?: SxProps<Theme>;
}

const parseValue = (value?: string | null): Date | null => {
    if (!value) {return null;}
    const parsed = parseISO(value);
    return isValid(parsed) ? parsed : null;
};

export function AppDatePicker({ label, value, onChange, required, size, fullWidth, disabled, readOnly, sx }: AppPickerProps) {
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
                label={label}
                value={parseValue(value)}
                onChange={(date) => onChange(date && isValid(date) ? format(date, 'yyyy-MM-dd') : '')}
                format='dd/MM/yyyy'
                disabled={disabled}
                readOnly={readOnly}
                slotProps={{
                    textField: { fullWidth, required, size, sx },
                    field: { clearable: !required && !readOnly },
                }}
            />
        </LocalizationProvider>
    );
}

export function AppDateTimePicker({ label, value, onChange, required, size, fullWidth, disabled, readOnly, sx }: AppPickerProps) {
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DateTimePicker
                label={label}
                value={parseValue(value)}
                onChange={(date) => onChange(date && isValid(date) ? format(date, "yyyy-MM-dd'T'HH:mm") : '')}
                format='dd/MM/yyyy hh:mm a'
                disabled={disabled}
                readOnly={readOnly}
                slotProps={{
                    textField: { fullWidth, required, size, sx },
                    field: { clearable: !required && !readOnly },
                }}
            />
        </LocalizationProvider>
    );
}
