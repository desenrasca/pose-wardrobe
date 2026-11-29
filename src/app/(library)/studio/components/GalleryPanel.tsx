'use client';

import { useGalleryPanel } from '@/app/(library)/studio/components/useGalleryPanel';
import type { GalleryImage } from '@/app/(library)/studio/components/useStudioScreen';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { CloudCheckIcon, CloudUploadIcon, DownloadIcon, Trash2Icon } from 'lucide-react';

interface GalleryPanelProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    images: GalleryImage[];
    onOpen: (image: GalleryImage) => void;
    onDelete: (resultId: string) => void;
    onDeleteAll: () => Promise<void>;
    driveAvailable: boolean;
    onSaveAllToDrive: () => void;
}

export function GalleryPanel({
    open,
    onOpenChange,
    images,
    onOpen,
    onDelete,
    onDeleteAll,
    driveAvailable,
    onSaveAllToDrive
}: GalleryPanelProps) {
    const unsaved = images.filter((image) => !image.result.driveFileId).length;
    const { confirming, downloading, downloadAll, deleteAll } = useGalleryPanel(open, images, onDeleteAll);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>生成した画像</SheetTitle>
                    <SheetDescription>
                        {images.length
                            ? `このブラウザに ${images.length} 件保存されています（新しい順）。`
                            : '生成した画像はここに保存されます（このブラウザ内）。'}
                    </SheetDescription>
                </SheetHeader>
                {images.length ? (
                    <div className="flex gap-2 px-4 pb-3">
                        <Button variant="outline" size="sm" disabled={downloading} onClick={() => void downloadAll()}>
                            <DownloadIcon />
                            {downloading ? 'ダウンロード中…' : 'すべてダウンロード'}
                        </Button>
                        {driveAvailable && unsaved ? (
                            <Button variant="outline" size="sm" onClick={onSaveAllToDrive}>
                                <CloudUploadIcon />
                                未保存の {unsaved} 件を Drive に保存
                            </Button>
                        ) : null}
                        <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={() => void deleteAll()}>
                            <Trash2Icon />
                            {confirming ? 'もう一度押すとすべて削除' : 'すべて削除'}
                        </Button>
                    </div>
                ) : null}
                <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-y-auto px-4 pb-4 sm:grid-cols-3">
                    {images.map((image) => (
                        <figure key={image.result.id} className="group relative overflow-hidden rounded-lg border bg-muted">
                            <button
                                type="button"
                                onClick={() => onOpen(image)}
                                aria-label={`${image.result.label} を開く`}
                                className="block w-full"
                            >
                                <img
                                    src={image.result.image?.dataUrl}
                                    alt={image.result.label}
                                    loading="lazy"
                                    className="aspect-3/4 w-full object-cover"
                                />
                            </button>
                            <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-0.5 bg-black/60 px-1.5 py-1 text-[10px] text-white">
                                {image.result.driveFileId ? (
                                    <CloudCheckIcon className="size-3 shrink-0" aria-label="Google Drive に保存済み" />
                                ) : null}
                                <span className="min-w-0 flex-1 truncate">{image.result.label}</span>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="text-white hover:bg-white/20 hover:text-white"
                                    aria-label={`${image.result.label} をダウンロード`}
                                    nativeButton={false}
                                    render={<a href={image.result.image?.dataUrl} download={`${image.result.label}.png`} />}
                                >
                                    <DownloadIcon />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="text-white hover:bg-white/20 hover:text-white"
                                    aria-label={`${image.result.label} を削除`}
                                    onClick={() => onDelete(image.result.id)}
                                >
                                    <Trash2Icon />
                                </Button>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    );
}
