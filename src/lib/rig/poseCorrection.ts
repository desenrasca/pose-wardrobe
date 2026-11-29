import type { FigurePlacement } from '@/lib/library/libraryState';

export interface RigCorrection {
    version: 1;
    code: string;
    savedAt: string;
    figures: FigurePlacement[];
}

// These are the joints actually understood by the current rig viewer.
// Reject unknown names instead of silently losing rotations during import.
const BONES = new Set([
    'root', 'spine', 'chest', 'neck', 'head',
    'shL', 'elL', 'wrL', 'haL', 'shR', 'elR', 'wrR', 'haR',
    'hipL', 'knL', 'anL', 'toL', 'hipR', 'knR', 'anR', 'toR'
]);

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function readFigures(value: unknown): FigurePlacement[] {
    if (!Array.isArray(value) || value.length < 1 || value.length > 8) {
        throw new Error('人物データが不正です（1〜8人に対応）。');
    }

    return value.map((figure, index) => {
        if (!record(figure) || !Array.isArray(figure.at) ||
            figure.at.length < 2 || figure.at.length > 3 || !figure.at.every(finiteNumber) ||
            !record(figure.rot)) {
            throw new Error(`人物${index + 1}の配置または回転データが不正です。`);
        }
        const rot: Record<string, number[]> = {};
        for (const [bone, angles] of Object.entries(figure.rot)) {
            if (!BONES.has(bone)) throw new Error(`未対応の関節名です: ${bone}`);
            if (!Array.isArray(angles) || angles.length !== 3 || !angles.every(finiteNumber)) {
                throw new Error(`関節${bone}の回転値が不正です。`);
            }
            rot[bone] = [...angles];
        }
        return { at: [...figure.at], rot };
    });
}

export function parseRigCorrection(value: unknown, expectedCode?: string, expectedFigures?: number): RigCorrection {
    if (!record(value) || value.version !== 1 || typeof value.code !== 'string' ||
        !/^[A-Za-z0-9_-]{1,80}$/.test(value.code) ||
        typeof value.savedAt !== 'string' || !Number.isFinite(Date.parse(value.savedAt))) {
        throw new Error('修正JSONの形式が不正か、未対応のバージョンです。');
    }
    if (expectedCode !== undefined && value.code !== expectedCode) {
        throw new Error(`別のポーズ用の修正です（${value.code}）。`);
    }
    const figures = readFigures(value.figures);
    if (expectedFigures !== undefined && figures.length !== expectedFigures) {
        throw new Error(`人物の数が一致しません（現在${expectedFigures}人、ファイル${figures.length}人）。`);
    }
    return { version: 1, code: value.code, savedAt: value.savedAt, figures };
}

export function makeRigCorrection(code: string, figures: FigurePlacement[]): RigCorrection {
    return parseRigCorrection({ version: 1, code, savedAt: new Date().toISOString(), figures }, code);
}

export function parseRigCorrectionsMap(value: unknown): Record<string, RigCorrection> {
    if (!record(value)) throw new Error('manual.jsonはポーズコードをキーにしたJSONオブジェクトである必要があります。');
    const entries: Record<string, RigCorrection> = {};
    for (const [code, correction] of Object.entries(value)) {
        entries[code] = parseRigCorrection(correction, code);
    }
    return entries;
}
