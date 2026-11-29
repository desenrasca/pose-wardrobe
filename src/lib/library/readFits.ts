import { loadDataText } from '@/lib/catalogue/dataText';
import { setFitData } from '@/lib/fitting/autofit';

let loaded = false;

export async function ensureFitData(): Promise<void> {
    if (loaded) return;
    const [autofit, dwfit] = await Promise.all([loadDataText('fits/autofit.json'), loadDataText('fits/dwfit.json')]);
    setFitData(JSON.parse(autofit), JSON.parse(dwfit));
    loaded = true;
}
