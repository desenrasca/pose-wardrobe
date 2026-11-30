import { readCatalogue } from '@/lib/catalogue/readCatalogue';
import { autoFit, startFigures } from '@/lib/fitting/autofit';
import { ensureFitData } from '@/lib/library/readFits';

export async function GET(request: Request, context: RouteContext<'/api/fits/[code]'>) {
    const { code } = await context.params;
    const catalogue = await readCatalogue();

    const pose = catalogue.poses.find((entry) => entry.code === code);
    if (!pose) return Response.json({ error: '不明なポーズです' }, { status: 404 });

    await ensureFitData();

    // Diagnostic comparison only: never change the existing default fit for any pose.
    // Keep the experiment limited to the reported P-GL-001 case.
    const source = code === 'P-GL-001' ? new URL(request.url).searchParams.get('fitSource') : null;
    const mode = source === 'multi' ? 'multi' : source === 'ik' ? 'ik' : source === 'mediapipe' ? 'mediapipe' : 'default';
    const fit = autoFit(pose, mode);
    if (!fit) return Response.json({ source: 'stock', figures: startFigures(pose), cams: {}, approx: true, props: null });

    return Response.json(fit, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
