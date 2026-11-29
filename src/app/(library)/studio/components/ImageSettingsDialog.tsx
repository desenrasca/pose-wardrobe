'use client';

import { DriveSettings } from '@/app/(library)/studio/components/DriveSettings';
import { ModelField } from '@/app/(library)/studio/components/ModelField';
import { PuterAccount } from '@/app/(library)/studio/components/PuterAccount';
import { useImageSettingsDialog } from '@/app/(library)/studio/components/useImageSettingsDialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CLOUDFLARE_COSTS, needsKey, presetFor, SERVICE_PRESETS } from '@/lib/studio/servicePresets';
import type { ServicePresetId, StudioSettings } from '@/lib/studio/types';
import { ExternalLinkIcon, PlusIcon, Trash2Icon } from 'lucide-react';

interface ImageSettingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    settings: StudioSettings;
    onSave: (settings: StudioSettings) => void;
    onClear: () => void;
}

export function ImageSettingsDialog({ open, onOpenChange, settings, onSave, onClear }: ImageSettingsDialogProps) {
    const { draft, add, remove, update, choosePreset, toggle, finished } = useImageSettingsDialog(open, settings);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>画像設定</DialogTitle>
                    <DialogDescription>
                        画像サービスを1つ以上追加してください。チェックしたサービスはすべて使われ、各ポーズがサービスごとに1回生成されます。キーはこのブラウザに残り、生成リクエストのときにだけ送信されます。Puter はキー不要で、代わりに自分の Puter アカウントでサインインします。
                    </DialogDescription>
                </DialogHeader>
                <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1">
                    {draft.services.map((service) => {
                        const preset = presetFor(service.preset);
                        const keyed = needsKey(service.preset);

                        return (
                            <div key={service.id} className="grid gap-2.5 rounded-lg border p-3">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        checked={draft.selected.includes(service.id)}
                                        onCheckedChange={() => toggle(service.id)}
                                        aria-label={`${preset.label} を使う`}
                                    />
                                    <Select
                                        value={service.preset}
                                        onValueChange={(value) => choosePreset(service.id, value as ServicePresetId)}
                                    >
                                        <SelectTrigger size="sm" className="min-w-0 flex-1">
                                            <SelectValue>{preset.label}</SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {SERVICE_PRESETS.map((option) => (
                                                <SelectItem key={option.id} value={option.id}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={`${preset.label} を削除`}
                                        onClick={() => remove(service.id)}
                                    >
                                        <Trash2Icon />
                                    </Button>
                                </div>
                                {keyed ? (
                                    <div className="grid gap-1">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor={`${service.id}-key`}>{preset.needsAccount ? 'APIトークン' : 'APIキー'}</Label>
                                            {preset.keyPage ? (
                                                <a
                                                    href={preset.keyPage}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                                                >
                                                    {preset.needsAccount ? 'トークンを作成' : 'キーを取得'}
                                                    <ExternalLinkIcon className="size-3" />
                                                </a>
                                            ) : null}
                                        </div>
                                        <Input
                                            id={`${service.id}-key`}
                                            type="password"
                                            autoComplete="off"
                                            value={service.apiKey}
                                            onChange={(event) => update(service.id, { apiKey: event.target.value })}
                                        />
                                    </div>
                                ) : (
                                    <PuterAccount />
                                )}
                                <div className={keyed ? 'grid gap-2 sm:grid-cols-2' : 'grid gap-2'}>
                                    <ModelField
                                        id={`${service.id}-model`}
                                        models={preset.models}
                                        value={service.model}
                                        onChange={(model) => update(service.id, { model })}
                                    />
                                    {preset.needsAccount ? (
                                        <div className="grid gap-1">
                                            <Label htmlFor={`${service.id}-account`}>アカウントID</Label>
                                            <Input
                                                id={`${service.id}-account`}
                                                value={service.accountId ?? ''}
                                                onChange={(event) => update(service.id, { accountId: event.target.value.trim() })}
                                                placeholder="32文字"
                                                autoComplete="off"
                                            />
                                        </div>
                                    ) : keyed ? (
                                        <div className="grid gap-1">
                                            <Label htmlFor={`${service.id}-url`}>ベースURL</Label>
                                            <Input
                                                id={`${service.id}-url`}
                                                value={service.baseURL}
                                                onChange={(event) => update(service.id, { baseURL: event.target.value })}
                                                placeholder="https://…/v1"
                                            />
                                        </div>
                                    ) : null}
                                </div>
                                {preset.needsAccount ? (
                                    <p className="text-xs text-muted-foreground">
                                        アカウントIDは Cloudflare ダッシュボードの Workers AI ページにあります。Workers AI
                                        権限のあるトークンを使ってください。利用料はその Cloudflare アカウントに請求され、1日分の無料枠があります。参照画像は最大{' '}
                                        {preset.maxReferences} 枚まで送信され、それぞれ {preset.maxReferenceSide! + 1}{' '}
                                        px 以内に縮小されます。
                                        {CLOUDFLARE_COSTS[service.model]
                                            ? ` このモデルの料金は ${CLOUDFLARE_COSTS[service.model]} です（10,000 Neurons あたり、00:00 UTC にリセット）。`
                                            : ''}
                                    </p>
                                ) : null}
                            </div>
                        );
                    })}
                    <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="outline" className="self-start" />}>
                            <PlusIcon />
                            サービスを追加
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-64">
                            {SERVICE_PRESETS.map((option) => (
                                <DropdownMenuItem key={option.id} onClick={() => add(option.id)}>
                                    {option.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <DriveSettings />
                </div>
                <DialogFooter>
                    <Button
                        variant="ghost"
                        onClick={() => {
                            onClear();
                            onOpenChange(false);
                        }}
                    >
                        すべてのサービスを削除
                    </Button>
                    <Button
                        onClick={() => {
                            onSave(finished());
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
