import React from 'react';
import type { Poultry } from '../../types/poultry';
import PoultryForm from './PoultryForm';

interface EditPoultryProps {
    open: boolean;
    poultry: Poultry;
    onClose: () => void;
    onSubmit: (poultry: Poultry) => void;
}

const EditPoultry: React.FC<EditPoultryProps> = ({ open, poultry, onClose, onSubmit }) => {
    const handleSubmit = (formData: Omit<Poultry, 'poultry_id'>) => {
        onSubmit({ ...formData, poultry_id: poultry.poultry_id });
    };

    return (
        <PoultryForm
            open={open}
            poultry={poultry}
            onClose={onClose}
            onSubmit={handleSubmit}
        />
    );
};

export default EditPoultry;