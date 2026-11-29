'use client';

import { BoardMenu } from '@/components/library/BoardMenu';
import { PromptBlock } from '@/components/library/PromptBlock';
import { useCostumeInspector } from '@/components/library/useCostumeInspector';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {  costumePrompt, costumePromptJa  } from '@/lib/catalogue/describeCostume';
import { DEFAULT_NEGATIVE_PROMPT } from '@/lib/catalogue/negativePrompt';
import type { Costume, LibraryItem } from '@/lib/catalogue/types';
import { DownloadIcon, Maximize2Icon, SparklesIcon, StarIcon } from 'lucide-react';

import wordsJa from '../../../data/words-ja.json';

const WORDS_JA = wordsJa as Record<string, string>;

const wordLabel = (word: string) => WORDS_JA[word] ?? word;
import Link from 'next/link';

interface CostumeInspectorProps {
    costume: Costume;
    onZoom: () => void;
    onSelect: (item: LibraryItem) => void;
}

export function CostumeInspector({ costume, onZoom, onSelect }: CostumeInspectorProps) {
    const { favourite, toggleFavourite, similar, inStudio, toggleStudio } = useCostumeInspector(costume);

    return (
        <div className="flex flex-col gap-4">
            <button type="button" onClick={onZoom} className="overflow-hidden rounded-lg border bg-white" aria-label="全画面で表示">
                <img
                    src={costume.mid}
                    alt={costume.words.map(wordLabel).join(' ')}
                    className="aspect-[2/3] w-full object-contain [filter:var(--image-filter)] [transform:var(--image-transform)]"
                />
            </button>
            <div>
                <p className="text-xs text-muted-foreground">
                    {costume.id} · {costume.cat}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {costume.words.map((word) => (
                        <Badge key={word} variant="outline" render={<Link href={`/costumes?words=${encodeURIComponent(word)}`} />}>
                            {wordLabel(word)}
                        </Badge>
                    ))}
                </div>
            </div>
            <PromptBlock title="プロンプト" text={costumePrompt(costume)} />
            <PromptBlock title="プロンプト（日本語）" text={costumePromptJa(costume)} compact />
            <PromptBlock title="ネガティブプロンプト" text={DEFAULT_NEGATIVE_PROMPT} compact />
            <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={toggleFavourite}>
                    <StarIcon className={favourite ? 'fill-amber-400 text-amber-400' : ''} />
                    {favourite ? 'お気に入り' : 'お気に入りに追加'}
                </Button>
                <BoardMenu uid={costume.uid} />
                <Button variant="outline" size="sm" onClick={toggleStudio}>
                    <SparklesIcon />
                    {inStudio ? 'スタジオに追加済み' : 'スタジオで使う'}
                </Button>
                <Button variant="outline" size="sm" onClick={onZoom}>
                    <Maximize2Icon />
                    全画面
                </Button>
                <Button variant="outline" size="sm" nativeButton={false} render={<a href={costume.full} download={`${costume.id}.webp`} />}>
                    <DownloadIcon />
                    ダウンロード
                </Button>
            </div>
            <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">似ている衣装</p>
                <div className="grid grid-cols-3 gap-2">
                    {similar.map((other) => (
                        <button
                            key={other.uid}
                            type="button"
                            onClick={() => onSelect(other)}
                            className="overflow-hidden rounded-md border bg-white"
                            aria-label={other.id}
                        >
                            <img src={other.thumb} alt="" loading="lazy" className="aspect-[2/3] w-full object-contain" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
