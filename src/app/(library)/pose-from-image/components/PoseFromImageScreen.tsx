'use client';

import { usePoseFromImageScreen } from '@/app/(library)/pose-from-image/components/usePoseFromImageScreen';
import { Button } from '@/components/ui/button';
import { ImageUpIcon } from 'lucide-react';

export function PoseFromImageScreen() {
    const { open, opening } = usePoseFromImageScreen();

    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <div className="max-w-md text-center">
                <ImageUpIcon className="mx-auto mb-4 size-10 text-muted-foreground" />
                <h1 className="mb-2 text-xl font-semibold">画像からポーズ作成</h1>
                <p className="mb-6 text-sm text-muted-foreground">
                    全身が写った1〜2人の写真やポーズ線画を入れてください。ポーズはこのブラウザ内で読み取られ、3Dマネキンに反映されます。リグ付きの .glb や .bvh としてダウンロードもできます。アップロードはされません。
                </p>
                <Button onClick={() => void open()} disabled={opening}>
                    {opening ? '開いています…' : '画像を選ぶ'}
                </Button>
            </div>
        </div>
    );
}
