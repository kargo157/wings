import type { FC } from 'react';
import type { PoultryFarm, PoultryFarmInput } from '../../api/generated/models';
import PoultryForm from './PoultryForm';

interface EditPoultryProps {
    open: boolean;
    poultry: PoultryFarm;
    onClose: () => void;
    onSubmit: (poultry: PoultryFarmInput) => void;
}

const EditPoultry: FC<EditPoultryProps> = ({ open, poultry, onClose, onSubmit }) => {
    const handleSubmit = (formData: PoultryFarmInput) => {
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
