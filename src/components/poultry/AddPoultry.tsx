import React from 'react';
import type { Poultry } from '../../types/poultry';
import PoultryForm from './PoultryForm';

interface AddPoultryProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (poultry: Omit<Poultry, 'poultry_id'>) => void;
}

const AddPoultry: React.FC<AddPoultryProps> = ({ open, onClose, onSubmit }) => (
    <PoultryForm
        open={open}
        poultry={null}
        onClose={onClose}
        onSubmit={onSubmit}
    />
);

export default AddPoultry;