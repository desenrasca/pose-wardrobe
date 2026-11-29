'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useLibrary } from '@/hooks/client/useLibrary';

export function useBoardMenu(uid: string) {
    const { state, toggleBoardItem, createBoard } = useLibrary();
    const [dialogOpen, setDialogOpen] = useState(false);
    const boards = Object.entries(state.boards).map(([name, uids]) => ({ name, holds: uids.includes(uid) }));

    const toggle = (name: string) => {
        const holds = state.boards[name]?.includes(uid);

        toggleBoardItem(name, uid);
        toast.success(holds ? `${name}から削除しました。` : `${name}に追加しました。`);
    };

    const createAndAdd = (name: string) => {
        if (!createBoard(name)) return;

        toggleBoardItem(name.trim(), uid);
        setDialogOpen(false);
        toast.success(`ボード「${name.trim()}」を作成しました。`);
    };

    return { boards, toggle, dialogOpen, setDialogOpen, createAndAdd };
}
