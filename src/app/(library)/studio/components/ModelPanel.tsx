'use client';

import { useModelPanel } from '@/app/(library)/studio/components/useModelPanel';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImagePlusIcon, XIcon } from 'lucide-react';

interface ModelPanelProps {
    photos: string[];
    description: string;
    onPhotos: (photos: string[]) => void;
    onDescription: (description: string) => void;
}

export function ModelPanel({ photos, description, onPhotos, onDescription }: ModelPanelProps) {
    const { addPhotos, input } = useModelPanel(photos, onPhotos);

    return (
        <section className="flex flex-col gap-3 rounded-lg border p-4">
            <h2 className="text-sm font-semibold">モデル</h2>
            <p className="text-xs text-muted-foreground">
                描きたい人物の写真を最大3枚まで追加できます。顔・髪・体型は維持され、ポーズは線画から取ります。
            </p>
            <div className="grid max-w-sm grid-cols-3 gap-2">
                {photos.map((photo, index) => (
                    <div key={photo.slice(-40)} className="relative">
                        <img src={photo} alt={`モデルの写真 ${index + 1}`} className="aspect-3/4 w-full rounded-md border object-cover" />
                        <Button
                            variant="secondary"
                            size="icon-xs"
                            className="absolute top-1 right-1"
                            aria-label="写真を削除"
                            onClick={() => onPhotos(photos.filter((_, other) => other !== index))}
                        >
                            <XIcon />
                        </Button>
                    </div>
                ))}
                {photos.length < 3 ? (
                    <button
                        type="button"
                        onClick={() => input.current?.click()}
                        className="flex aspect-3/4 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs text-muted-foreground hover:bg-accent"
                    >
                        <ImagePlusIcon className="size-5" />
                        写真を追加
                    </button>
                ) : null}
            </div>
            <input
                ref={input}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                hidden
                onChange={(event) => void addPhotos(event.target.files)}
            />
            <div className="grid gap-1.5">
                <Label htmlFor="description">説明</Label>
                <Textarea
                    id="description"
                    value={description}
                    onChange={(event) => onDescription(event.target.value)}
                    placeholder="成人女性、黒髪の長いウェーブ、細身で引き締まった体型"
                    rows={3}
                />
            </div>
            <p className="text-xs text-muted-foreground">写真はこのブラウザ内に残り、生成リクエストのときにだけ送信されます。</p>
        </section>
    );
}
