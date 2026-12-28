'use client';

import MoveForm from '@/components/cardistry/CardistryContent/MoveForm/MoveForm';
import Modal from '@/components/common/Modal/Modal';
import { Move } from '@/lib/static/types';
import MoveHelpers from '@/lib/utils/MoveHelpers';

type EditMoveModalProps = {
    move: Move;
    // The card it grows out of
    originRect: DOMRect;
    onCloseStart: () => void;
    onClose: () => void;
    onEdit: (move: Move) => void;
};

const EditMoveModal: React.FC<EditMoveModalProps> = ({
    move,
    originRect,
    onCloseStart,
    onClose,
    onEdit,
}) => {
    // -------------------------------------------------------------------------
    // HANDLERS
    // -------------------------------------------------------------------------

    const handleSubmit = async (values: {
        name: string;
        type: string;
        tutorial: string;
        notes?: string;
        count?: number;
    }): Promise<void> => {
        const updated = await MoveHelpers.update(move.id, values);
        onEdit(updated);
        onClose();
    };

    // -------------------------------------------------------------------------
    // MARKUP
    // -------------------------------------------------------------------------

    return (
        <Modal
            title="EDIT CARD"
            onClose={onClose}
            originRect={originRect}
            onCloseStart={onCloseStart}
            variant="playing-card"
        >
            <MoveForm
                submitLabel="Save"
                initialValues={move}
                onSubmit={handleSubmit}
                onClose={onClose}
            />
        </Modal>
    );
};

export default EditMoveModal;
