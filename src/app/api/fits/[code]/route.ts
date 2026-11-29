import { readCatalogue } from '@/lib/catalogue/readCatalogue';
import { autoFit, startFigures } from '@/lib/fitting/autofit';
import { ensureFitData, getManualRigCorrection } from '@/lib/library/readFits';

export async function GET(_request: Request, context: RouteContext<'/api/fits/[code]'>) {
    const { code } = await context.params;
    const catalogue = await readCatalogue();

    const pose = catalogue.poses.find((entry) => entry.code === code);
    if (!pose) return Response.json({ error: '不明なポーズです' }, { status: 404 });

    await ensureFitData();

    const fit = autoFit(pose);
    const base = fit ?? { source: 'stock' as const, figures: startFigures(pose), cams: {}, approx: true, props: null };
    const correction = getManualRigCorrection(code);

    // Never let a stale/mismatched override silently drop a person.
    if (correction && correction.figures.length === base.figures.length) {
        return Response.json(
            { ...base, figures: correction.figures, autoFigures: base.figures, source: 'edited', approx: false },
            { headers: { 'Cache-Control': 'public, max-age=3600' } }
        );
    }
    if (correction) console.warn(`Ignoring manual rig correction with mismatched figure count: ${code}`);

    return Response.json(base, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
