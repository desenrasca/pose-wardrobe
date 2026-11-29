'use client';

import { shrinkPhoto } from '@/lib/studio/shrinkPhoto';
import { useRef } from 'react';
import { toast } from 'sonner';

export function useScenePhoto(onPhoto: (photo: string) => void) {
    const input = useRef<HTMLInputElement>(null);

    const choose = async (files: FileList | null) => {
        const file = files?.[0];

        if (!file?.type.startsWith('image/')) return;

        try {
            onPhoto(await shrinkPhoto(file));
        } catch {
            toast.error('その画像を読み込めませんでした。');
        }

        if (input.current) input.current.value = '';
    };

    return { input, choose };
}
