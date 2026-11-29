// Node.js >=24: node --experimental-strip-types scripts/merge-rig-correction.mjs path/to/P-GL-001-rig-correction.json
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRigCorrection, parseRigCorrectionsMap } from '../src/lib/rig/poseCorrection.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2];

if (!input) {
    console.error('Usage: node --experimental-strip-types scripts/merge-rig-correction.mjs <correction.json>');
    process.exitCode = 2;
} else {
    try {
        const correction = parseRigCorrection(JSON.parse(await readFile(input, 'utf8')));
        const primary = path.join(root, 'data/fits/manual.json');
        const mirror = path.join(root, 'public/data-static/fits/manual.json');
        const corrections = parseRigCorrectionsMap(JSON.parse(await readFile(primary, 'utf8')));
        const existed = Boolean(corrections[correction.code]);
        corrections[correction.code] = correction;
        const sorted = Object.fromEntries(Object.entries(corrections).sort(([a], [b]) => a.localeCompare(b)));
        const content = JSON.stringify(sorted, null, 2) + '\n';

        // Keep the Node and Cloudflare static data copies identical.
        await writeFile(primary, content);
        await writeFile(mirror, content);
        console.log(`${existed ? 'Updated' : 'Added'} ${correction.code} in both manual.json files. Review diff before commit.`);
    } catch (error) {
        console.error('Failed to merge correction:', error.message);
        process.exitCode = 1;
    }
}
