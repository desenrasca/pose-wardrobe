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
        loadDataText('fits/manual.json').catch((error: unknown) => {
            console.warn('Shared rig corrections are unavailable; using automatic fits.', error);
            return '{}';
        })
    ]);
    let validated: Record<string, RigCorrection> = {};
    try {
        validated = parseRigCorrectionsMap(JSON.parse(corrections));
    } catch (error) {
        // A malformed manual file must not disable the entire pose catalogue.
        console.warn('Invalid shared rig corrections; using automatic fits.', error);
    }
    setFitData(JSON.parse(autofit), JSON.parse(dwfit));
    manual = validated;
    loaded = true;
}

export function getManualRigCorrection(code: string): RigCorrection | null {
    return manual[code] ?? null;
}
