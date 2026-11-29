import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from '@/lib/catalogue/dataDir';

// Loads a file from data/ (e.g. 'catalogue.json', 'fits/autofit.json').
// On Cloudflare Workers there is no real filesystem in the bundle, so the
// copies under public/data-static/ are fetched through the ASSETS binding.
// Everywhere else (dev, node server, build-time prerender) the real file
// under data/ is read from disk.
const cache = new Map<string, string>();

export async function loadDataText(rel: string): Promise<string> {
    const hit = cache.get(rel);
    if (hit !== undefined) return hit;
    {
        const pending = (async () => {
            try {
                const { getCloudflareContext } = await import('@opennextjs/cloudflare');
                const { env } = await getCloudflareContext({ async: true });
                const assets = (env as { ASSETS?: { fetch: (input: string) => Promise<Response> } }).ASSETS;
                if (assets) {
                    const res = await assets.fetch(`https://assets.local/data-static/${rel}`);
                    if (res.ok) return await res.text();
                }
            } catch {
                // Not running on Cloudflare; fall through to the filesystem.
            }
            return readFile(path.join(await dataDir(), rel), 'utf8');
        })();
        const text = await pending;
        cache.set(rel, text);
        return text;
    }
}
