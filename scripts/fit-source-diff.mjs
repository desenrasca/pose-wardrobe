import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const AF = JSON.parse(await readFile(new URL('../data/fits/autofit.json', import.meta.url), 'utf8'));
const DW = JSON.parse(await readFile(new URL('../data/fits/dwfit.json', import.meta.url), 'utf8'));
const JOINTS = { 11: 'shoulder_L', 12: 'shoulder_R', 13: 'elbow_L', 14: 'elbow_R', 15: 'wrist_L', 16: 'wrist_R', 23: 'hip_L', 24: 'hip_R', 25: 'knee_L', 26: 'knee_R', 27: 'ankle_L', 28: 'ankle_R' };
const VIEWS = ['正面', '上から', '下から', '横', '斜め'];

export function compareSourceDetections(code, mp = AF, dw = DW) {
    const results = [];
    for (const view of VIEWS) {
        const a = mp[code]?.[view]?.figures?.[0];
        const d = dw[code]?.[view]?.people?.[0];
        if (!a || !d || mp[code][view].found !== 1 || dw[code][view].people.length !== 1) continue;
        for (const [key, name] of Object.entries(JOINTS)) {
            const index = Number(key), image = a.image[index], candidate = d.kp[index];
            if (!image || !candidate || !a.world[index]) continue;
            results.push({
                code, view, joint: name,
                distancePx: Math.round(Math.hypot((image[0] - candidate[0]) * 900, (image[1] - candidate[1]) * 1200)),
                mpConfidence: Number(a.world[index][3].toFixed(2)),
                dwConfidence: Number(candidate[2].toFixed(2))
            });
        }
    }
    return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const code = process.argv[2] || 'P-GL-001';
    const rows = compareSourceDetections(code).sort((a, b) => b.distancePx - a.distancePx);
    if (!rows.length) { console.error('Pose or matching one-person detection not found:', code); process.exitCode = 1; }
    else {
        console.log('Landmark disagreement between MediaPipe and DW, not verified rig error:');
        console.table(rows.filter(x => x.distancePx >= 45));
        console.log('Large disagreements identify points worth reviewing visually; neither source is ground truth.');
    }
}
