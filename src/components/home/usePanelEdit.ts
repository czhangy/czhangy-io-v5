import { useEffect, useRef, useState } from 'react';

// Edit mode for a home panel, which also ends on a click outside the panel.
// The whole panel counts as inside, or its edit button would close the form
// and then reopen it
const usePanelEdit = () => {
    const editFormRef = useRef<HTMLDivElement>(null);
    const [isEditing, setIsEditing] = useState<boolean>(false);

    useEffect(() => {
        if (!isEditing) return;

        const handleClickOutside = (e: MouseEvent) => {
            const panel = editFormRef.current?.closest('[data-panel]');
            if (panel && !panel.contains(e.target as Node)) setIsEditing(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, [isEditing]);

    return { editFormRef, isEditing, setIsEditing };
};

export default usePanelEdit;
