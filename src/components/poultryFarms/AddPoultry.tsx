import type { FC } from 'react';
import type { PoultryFarmInput } from '../../api/generated/models';
import PoultryForm from './PoultryForm';

interface AddPoultryProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (poultry: PoultryFarmInput) => void;
}

const AddPoultry: FC<AddPoultryProps> = ({ open, onClose, onSubmit }) => (
    <PoultryForm
        open={open}
        poultry={null}
        onClose={onClose}
        onSubmit={onSubmit}
    />
);

export default AddPoultry;
