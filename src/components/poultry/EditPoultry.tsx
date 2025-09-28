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
    const handleSubmit = (formData: Poultry) => {
        onSubmit(formData);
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