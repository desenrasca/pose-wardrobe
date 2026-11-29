'use client';

import { useNegativePromptDialog } from '@/app/(library)/studio/components/useNegativePromptDialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_NEGATIVE_PROMPT } from '@/lib/catalogue/negativePrompt';

interface NegativePromptDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    value: string;
    onSave: (value: string) => void;
}

export function NegativePromptDialog({ open, onOpenChange, value, onSave }: NegativePromptDialogProps) {
    const { draft, setDraft } = useNegativePromptDialog(open, value);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>ネガティブプロンプト</DialogTitle>
                    <DialogDescription>
                        すべての画像で避けるべき内容です。ネガティブプロンプトを個別に受け取るサービスにはそのまま渡され、それ以外ではプロンプト末尾の Avoid 行として読み込まれます。
                    </DialogDescription>
                </DialogHeader>
                <Textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    rows={8}
                    aria-label="ネガティブプロンプト"
                    className="max-h-[50dvh] text-xs"
                />
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDraft(DEFAULT_NEGATIVE_PROMPT)}>
                        デフォルトに戻す
                    </Button>
                    <Button
                        onClick={() => {
                            onSave(draft);
                            onOpenChange(false);
                        }}
                    >
                        保存
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
