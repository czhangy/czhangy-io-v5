'use client';

import MoveForm from '@/components/cardistry/CardistryContent/MoveForm/MoveForm';
import Modal from '@/components/common/Modal/Modal';
import { Move } from '@/lib/static/types';
import MoveHelpers from '@/lib/utils/MoveHelpers';

type AddMoveModalProps = {
    // The blank card it grows out of
    originRect: DOMRect;
    onCloseStart: () => void;
    onClose: () => void;
    onAdd: (move: Move) => void;
};

const AddMoveModal: React.FC<AddMoveModalProps> = ({
    originRect,
    onCloseStart,
    onClose,
    onAdd,
}) => {
    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleSubmit = async (values: {
        name: string;
        type: string;
        tutorial: string;
        notes?: string;
    }): Promise<void> => {
        const created = await MoveHelpers.create(values);
        onAdd(created);
        onClose();
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <Modal
            title="NEW CARD"
            onClose={onClose}
            originRect={originRect}
            onCloseStart={onCloseStart}
            variant="playing-card"
        >
            <MoveForm
                submitLabel="Add"
                onSubmit={handleSubmit}
                onClose={onClose}
            />
        </Modal>
    );
};

export default AddMoveModal;
