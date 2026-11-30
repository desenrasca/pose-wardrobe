import type { FigurePlacement } from '@/lib/library/libraryState';

export interface RigImage {
    label: string;
    jp: string;
    url: string;
    yaw: number;
    pitch: number;
}

export interface RigOpenOptions {
    code: string;
    title: string;
    figures: FigurePlacement[];
    source: string;
    images: RigImage[];
    imageIndex: number;
    position: string;
    framing: 'upper' | 'full';
    proportions: Record<string, number | null> | null;
    onStep: ((direction: number, imageJp: string) => void) | null;
    onSave?: (figures: FigurePlacement[]) => void;
    onRefit?: () => FigurePlacement[] | null;
    /** Experimental comparison; changes only the visible rig until Save is explicitly selected. */
    onCompareFit?: (() => Promise<FigurePlacement[]>) | null;
    /** Experimental front 2D joint position adjustment; does not save unless user requests it. */
    onRefineFit?: (() => Promise<FigurePlacement[]>) | null;
    /** P-GL-001-only experimental guarded side-view / contact fitting; no automatic save. */
    onMultiFit?: (() => Promise<FigurePlacement[]>) | null;
    onStudio?: (image: string, depth: string) => void;
    onCreate?: (views: RigView[], figures: FigurePlacement[]) => void;
}

export interface RigView {
    jp: string;
    label: string;
    yaw: number;
    pitch: number;
    full: string;
    depth: string;
}

export const RigViewer: {
    open(options: RigOpenOptions): Promise<void>;
    close(): void;
    fromImage(): void;
};
