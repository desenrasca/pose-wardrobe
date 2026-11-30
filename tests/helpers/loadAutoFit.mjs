import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../../' + path, import.meta.url), 'utf8');
const asModuleUrl = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');

// Execute the real fitting and FK implementation without requiring a Next.js
// bundler. Rewrite only module import paths, not the fitting algorithms.
export async function loadRealFit() {
    const [fitSource, engineSource, angleSource, catalogueText, autofitText, dwfitText] = await Promise.all([
        read('src/lib/fitting/autofit.js'), read('src/lib/rig/engine.js'),
        read('src/lib/catalogue/angles.ts'), read('data/catalogue.json'),
        read('data/fits/autofit.json'), read('data/fits/dwfit.json')
    ]);
    const match = angleSource.match(/export const ANGLES: ViewAngle\[\] = \[([\s\S]*?)\];/);
    if (!match) throw new Error('ANGLE list not found; test loader must be updated');
    const angleURL = asModuleUrl('export const ANGLES = [' + match[1] + '];');
    const engineURL = asModuleUrl(engineSource);
    const originalRigImport = 'import { RIG as R } from "@/lib/rig/engine";';
    const originalAnglesImport = 'import { ANGLES as ANG } from "@/lib/catalogue/angles";';
    if (!fitSource.includes(originalRigImport) || !fitSource.includes(originalAnglesImport))
        throw new Error('Fitting imports changed; cannot run real implementation');
    const rewritten = fitSource.replace(originalRigImport, 'import { RIG as R } from "' + engineURL + '";')
        .replace(originalAnglesImport, 'import { ANGLES as ANG } from "' + angleURL + '";');
    const [fit, engine] = await Promise.all([import(asModuleUrl(rewritten)), import(engineURL)]);
    fit.setFitData(JSON.parse(autofitText), JSON.parse(dwfitText));
    const catalogue = JSON.parse(catalogueText);
    return { fit, RIG: engine.RIG, getPose: code => catalogue.poses.find(p => p.code === code) };
}
