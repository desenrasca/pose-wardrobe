import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadRealFit } from './helpers/loadAutoFit.mjs';

const { fit, RIG, getPose } = await loadRealFit();
const pose = getPose('P-GL-001');

test('P-GL-001 direct MediaPipe fit is reproducibly different from default', () => {
    assert.ok(pose);
    const baseline = fit.autoFit(pose, 'default');
    const direct = fit.autoFit(pose, 'mediapipe');
    assert.ok(baseline && direct, 'both comparison modes must be available');
    assert.equal(baseline.figures.length, 1);
    assert.equal(direct.figures.length, 1);
    assert.notDeepEqual(direct.figures, baseline.figures, 'comparison must not silently select the same final rig');

    const p0 = RIG.fk(baseline.figures[0].rot, RIG.BODIES[0].b).P;
    const p1 = RIG.fk(direct.figures[0].rot, RIG.BODIES[0].b).P;
    const moved = ['wrL', 'wrR', 'hipL', 'hipR', 'knL', 'knR']
        .map(j => Math.hypot(...p0[j].map((v, k) => v - p1[j][k])));
    assert.ok(Math.max(...moved) > 0.02, 'world-space wrist/hip/leg pose must visibly change');
});

test('default mode remains identical for other poses', () => {
    const other = getPose('P-GL-002');
    assert.ok(other);
    assert.deepEqual(fit.autoFit(other, 'default'), fit.autoFit(other));
});

test('comparison is opt-in for P-GL-001 only and callback is forwarded by 3D viewer', async () => {
    const [route,viewer,client] = await Promise.all([
        readFile(new URL('../src/app/api/fits/[code]/route.ts', import.meta.url), 'utf8'),
        readFile(new URL('../src/lib/rig/viewer.js', import.meta.url), 'utf8'),
        readFile(new URL('../src/hooks/client/useRigViewer.ts', import.meta.url), 'utf8')
    ]);
    assert.match(route, /code === 'P-GL-001' && new URL\(request\.url\)/);
    assert.match(client, /onCompareFit: pose\.code === 'P-GL-001'/);
    assert.match(viewer, /async open\(\{[^}]*onCompareFit[^}]*\}\)/);
    assert.match(viewer, /showRig\(ov, \{ code, title:.*figures, onSave, onRefit, onCompareFit,/);
    assert.match(viewer, /onCompareFit \? '<button data-p="compare-mp"/);
});
