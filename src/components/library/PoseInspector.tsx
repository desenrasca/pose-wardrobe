'use client';

import { BoardMenu } from '@/components/library/BoardMenu';
import { PromptBlock } from '@/components/library/PromptBlock';
import { usePoseInspector } from '@/components/library/usePoseInspector';
import { Button } from '@/components/ui/button';
import { ANGLES } from '@/lib/catalogue/angles';
import {  posePrompt, posePromptJa  } from '@/lib/catalogue/describePose';
import { DEFAULT_NEGATIVE_PROMPT } from '@/lib/catalogue/negativePrompt';
import { poseName, type LibraryItem, type Pose } from '@/lib/catalogue/types';
import { cn } from '@/lib/utils';
import { BoxesIcon, DownloadIcon, Maximize2Icon, SparklesIcon, StarIcon } from 'lucide-react';

interface PoseInspectorProps {
    pose: Pose;
    list: LibraryItem[];
    angle: string;
    onAngle: (angle: string) => void;
    onZoom: () => void;
}

export function PoseInspector({ pose, list, angle, onAngle, onZoom }: PoseInspectorProps) {
    const { image, favourite, toggleFavourite, openRig, opening, saved, inStudio, toggleStudio } = usePoseInspector(pose, list, angle);

    return (
        <div className="flex flex-col gap-4">
            <button type="button" onClick={onZoom} className="overflow-hidden rounded-lg border bg-white" aria-label="全画面で表示">
                <img
                    src={image.full}
                    alt={poseName(pose)}
                    className="aspect-[3/4] w-full object-contain [filter:var(--image-filter)] [transform:var(--image-transform)]"
                />
            </button>
            <div className="grid grid-cols-5 gap-1.5">
                {ANGLES.filter((entry) => pose.images[entry.jp]).map((entry) => (
                    <button
                        key={entry.jp}
                        type="button"
                        onClick={() => onAngle(entry.jp)}
                        aria-pressed={entry.jp === angle}
                        className={cn(
                            'flex flex-col items-center gap-1 text-[11px] text-muted-foreground',
                            entry.jp === angle && 'text-foreground'
                        )}
                    >
                        <img
                            src={pose.images[entry.jp].thumb}
                            alt=""
                            className={cn(
                                'aspect-[3/4] w-full rounded-md border bg-white object-contain',
                                entry.jp === angle && 'ring-2 ring-primary'
                            )}
                        />
                        {entry.jp}
                    </button>
                ))}
            </div>
            <div>
                <p className="text-xs text-muted-foreground">
                    {pose.code} · {pose.line} · {pose.jcls}
                </p>
                <h2 className="text-lg font-semibold leading-snug">{poseName(pose)}</h2>
            </div>
            <PromptBlock title="プロンプト" text={posePrompt(pose, angle)} note="カメラの説明は上で選んだアングルに合わせて変わります。" />
            <PromptBlock title="プロンプト（日本語）" text={posePromptJa(pose, angle)} compact />
            <PromptBlock title="ネガティブプロンプト" text={DEFAULT_NEGATIVE_PROMPT} compact />
            <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => void openRig()} disabled={opening}>
                    <BoxesIcon />
                    {opening ? '読み込み中…' : '3Dリグと書き出し'}
                </Button>
                <Button variant="outline" size="sm" onClick={toggleFavourite}>
                    <StarIcon className={favourite ? 'fill-amber-400 text-amber-400' : ''} />
                    {favourite ? 'お気に入り' : 'お気に入りに追加'}
                </Button>
                <BoardMenu uid={pose.uid} />
                <Button variant="outline" size="sm" onClick={toggleStudio}>
                    <SparklesIcon />
                    {inStudio ? 'スタジオに追加済み' : 'スタジオに追加'}
                </Button>
                <Button variant="outline" size="sm" onClick={onZoom}>
                    <Maximize2Icon />
                    全画面
                </Button>
                <Button variant="outline" size="sm" nativeButton={false} render={<a href={image.full} download={`${pose.code}.webp`} />}>
                    <DownloadIcon />
                    ダウンロード
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">
                {saved ? 'リグは保存済みです。' : ''}「3Dリグと書き出し」を開くと、このポーズをマネキンで確認したり、線画と比べたり、関節の調整や体型の変更ができ、.glb / .bvh でダウンロードできます。
            </p>
        </div>
    );
}
