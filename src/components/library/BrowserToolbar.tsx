'use client';

import { useBrowserToolbar } from '@/components/library/useBrowserToolbar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ANGLES } from '@/lib/catalogue/angles';
import type { SortOrder } from '@/lib/catalogue/filterItems';
import { SearchIcon, SlidersHorizontalIcon } from 'lucide-react';

interface BrowserToolbarProps {
    title: string;
    count: number;
    showsAngles: boolean;
    query: string;
    sort: SortOrder;
    angle: string;
    compareCount: number;
    onQuery: (value: string) => void;
    onSort: (value: SortOrder) => void;
    onAngle: (value: string) => void;
    onCompare: () => void;
}

const SORT_LABELS: Record<SortOrder, string> = { number: '番号', name: '名前', shuffle: 'シャッフル' };

export function BrowserToolbar({
    title,
    count,
    showsAngles,
    query,
    sort,
    angle,
    compareCount,
    onQuery,
    onSort,
    onAngle,
    onCompare
}: BrowserToolbarProps) {
    const { draft, setDraft, adjustments, cellSize, setCellSize, setAdjustment, resetView } = useBrowserToolbar(query, onQuery);

    return (
        <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <h1 className="text-base font-semibold">{title}</h1>
            <span className="text-sm text-muted-foreground tabular-nums">{count.toLocaleString()}</span>
            <div className="relative ml-auto w-full min-w-0 sm:w-64">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={showsAngles ? '名前・IDで検索（例：P-EV-015）' : 'キーワード・IDで検索（例：C-WI-0004）'}
                    className="pl-8"
                    aria-label="検索"
                />
            </div>
            {showsAngles ? (
                <ToggleGroup
                    value={[angle]}
                    onValueChange={(value) => value[0] && onAngle(value[0])}
                    variant="outline"
                    size="sm"
                    aria-label="表示アングル"
                    className="max-w-full overflow-x-auto"
                >
                    {ANGLES.map((entry) => (
                        <ToggleGroupItem key={entry.jp} value={entry.jp} title={entry.jp}>
                            {entry.jp}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            ) : null}
            <Select value={sort} onValueChange={(value) => onSort(value as SortOrder)}>
                <SelectTrigger size="sm" aria-label="並び替え" className="w-28">
                    <SelectValue>{SORT_LABELS[sort]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {(Object.keys(SORT_LABELS) as SortOrder[]).map((order) => (
                        <SelectItem key={order} value={order}>
                            {SORT_LABELS[order]}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
                    <SlidersHorizontalIcon />
                    表示
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>サムネイルサイズ</DropdownMenuLabel>
                        <div className="px-2 pb-2">
                            <Slider
                                value={[cellSize]}
                                min={110}
                                max={300}
                                step={4}
                                onValueChange={(value) => setCellSize(Array.isArray(value) ? value[0] : value)}
                                aria-label="サムネイルサイズ"
                            />
                        </div>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem checked={adjustments.flip} onCheckedChange={(checked) => setAdjustment({ flip: checked })}>
                        左右反転
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                        checked={adjustments.invert}
                        onCheckedChange={(checked) => setAdjustment({ invert: checked })}
                    >
                        色を反転
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>コントラスト</DropdownMenuLabel>
                        <div className="px-2 pb-2">
                            <Slider
                                value={[adjustments.contrast]}
                                min={0.6}
                                max={1.8}
                                step={0.05}
                                onValueChange={(value) => setAdjustment({ contrast: Array.isArray(value) ? value[0] : value })}
                                aria-label="コントラスト"
                            />
                        </div>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>色合い</DropdownMenuLabel>
                        <div className="px-2 pb-2">
                            <Slider
                                value={[adjustments.tint]}
                                min={0}
                                max={360}
                                step={5}
                                onValueChange={(value) => setAdjustment({ tint: Array.isArray(value) ? value[0] : value })}
                                aria-label="色合い"
                            />
                        </div>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={resetView}>表示をリセット</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Button variant={compareCount ? 'default' : 'outline'} size="sm" onClick={onCompare}>
                比較{compareCount ? ` ${compareCount}` : ''}
            </Button>
        </div>
    );
}
