'use client';

import { useNewBoardDialog } from '@/components/library/useNewBoardDialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface NewBoardDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreate: (name: string) => void;
}

export function NewBoardDialog({ open, onOpenChange, onCreate }: NewBoardDialogProps) {
    const { name, setName, submit } = useNewBoardDialog(open, onCreate);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader>
                        <DialogTitle>新しいボード</DialogTitle>
                        <DialogDescription>1キャラクター分のポーズと衣装を集めるボードです。</DialogDescription>
                    </DialogHeader>
                    <Input
                        autoFocus
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="ボード名"
                        aria-label="ボード名"
                    />
                    <DialogFooter>
                        <Button type="submit" disabled={!name.trim()}>
                            ボードを作成
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
