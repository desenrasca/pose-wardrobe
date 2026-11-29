'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface DriveAskDialogProps {
    open: boolean;
    onAccept: () => void;
    onLater: () => void;
    onNever: () => void;
}

export function DriveAskDialog({ open, onAccept, onLater, onNever }: DriveAskDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(next) => !next && onLater()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>画像を Google Drive に保存しますか？</DialogTitle>
                    <DialogDescription>
                        新しい画像は、作成されるとすぐにあなたの Google Drive の Pose Wardrobe フォルダにアップロードされます。まず Google にアクセス許可を求められます。サイトが見られるのは、そこで作成したファイルだけです。画像設定でいつでもオフにできます。
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:justify-between">
                    <Button variant="ghost" onClick={onNever}>
                        今後表示しない
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onLater}>
                            あとで
                        </Button>
                        <Button onClick={onAccept}>Google Drive に接続</Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
