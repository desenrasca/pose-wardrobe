import { loadDataText } from '@/lib/catalogue/dataText';
import { readPostures } from '@/lib/catalogue/readPostures';
import type { Catalogue } from '@/lib/catalogue/types';


function withMediaBase(catalogue: Catalogue, base: string): Catalogue {
    if (!base) return catalogue;

    const url = (file: string) => `${base}${file}`;

    return {
        ...catalogue,
        poses: catalogue.poses.map((pose) => ({
            ...pose,
            images: Object.fromEntries(
                Object.entries(pose.images).map(([angle, image]) => [angle, { thumb: url(image.thumb), full: url(image.full) }])
            )
        })),
        costumes: catalogue.costumes.map((costume) => ({
            ...costume,
            thumb: url(costume.thumb),
            mid: url(costume.mid),
            full: url(costume.full)
        }))
    };
}

let cachedCatalogue: Catalogue | null = null;

export async function readCatalogue(): Promise<Catalogue> {
    // The catalogue is immutable at runtime; memoize it in module scope
    // (Cache Components are disabled for the Cloudflare deployment).
    if (cachedCatalogue) return cachedCatalogue;

    const catalogue = JSON.parse(await loadDataText('catalogue.json')) as Catalogue;
    const postures = await readPostures(catalogue.poses);
    const described = {
        ...catalogue,
        poses: catalogue.poses.map((pose) =>
            postures.has(pose.code) ? { ...pose, posture: postures.get(pose.code)?.en, postureJa: postures.get(pose.code)?.ja } : pose
        )
    };

    cachedCatalogue = withMediaBase(described, (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? '').replace(/\/$/, ''));
    return cachedCatalogue;
}
