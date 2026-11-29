import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The data/ folder sits at the project root in dev and in the standalone
// build, and beside the bundled handler in the OpenNext/Workers build
// (where process.cwd() is not the app root). existsSync is unreliable in
// the Workers fs shim, so probe by actually reading the catalogue file.
let resolvedValue: string | null = null;

export async function dataDir(): Promise<string> {
    if (resolvedValue !== null) return resolvedValue;
    {
        const pending = (async () => {
        const candidates = [path.join(process.cwd(), 'data')];
        for (const rel of ['./data', '../data', '../../data', '../../../data']) {
            try {
                candidates.push(fileURLToPath(new URL(rel, import.meta.url)));
            } catch {
                // import.meta.url may not be a file URL in every runtime; skip.
            }
        }
        for (const dir of candidates) {
            try {
                await readFile(path.join(dir, 'catalogue.json'), 'utf8');
                return dir;
            } catch {
                // Not here; try the next candidate.
            }
        }
        return candidates[0];
        })();
        resolvedValue = await pending;
        return resolvedValue;
    }
}
