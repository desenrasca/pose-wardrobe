import { loadDataText } from '@/lib/catalogue/dataText';
import { setFitData } from '@/lib/fitting/autofit';
import { parseRigCorrectionsMap, type RigCorrection } from '@/lib/rig/poseCorrection';

let loaded = false;
let manual: Record<string, RigCorrection> = {};

export async function ensureFitData(): Promise<void> {
    if (loaded) return;
    const [autofit, dwfit, corrections] = await Promise.all([
        loadDataText('fits/autofit.json'),
        loadDataText('fits/dwfit.json'),
        loadDataText('fits/manual.json')
    ]);
    const validated = parseRigCorrectionsMap(JSON.parse(corrections));
    setFitData(JSON.parse(autofit), JSON.parse(dwfit));
    manual = validated;
    loaded = true;
}

export function getManualRigCorrection(code: string): RigCorrection | null {
    return manual[code] ?? null;
}
