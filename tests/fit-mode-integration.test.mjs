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

test('front 2D joint fitter changes actual FK with bounded joint rotations', () => {
    const raw=fit.autoFit(pose,'mediapipe'),refined=fit.autoFit(pose,'ik');
    assert.ok(raw && refined);
    assert.notDeepEqual(raw.figures,refined.figures,'the optional correction must be real, not a no-op');
    const r=raw.figures[0].rot,f=refined.figures[0].rot;
    const limits={root:18,spine:24,chest:18,shL:40,shR:40,elL:44,elR:44,hipL:28,hipR:28,knL:32,knR:32};
    for(const [bone,limit] of Object.entries(limits))
        for(let axis=0;axis<3;axis++)
            assert.ok(Math.abs((f[bone]?.[axis]??0)-(r[bone]?.[axis]??0))<=limit+0.001,
                `excessive ${bone}.${axis} rotation change`);
});

test('P-GL-001 guarded multi-view mode obeys the front, side, contact and foot gates', () => {
    const d=fit.evaluateMultiView(pose);
    assert.ok(d && Number.isFinite(d.before.sideRms));
    console.log('P-GL-001 multi-view fit diagnostics:', JSON.stringify(d));
    // The checked-in P-GL-001 reference is a known repro case. Do not silently
    // turn this comparison into a no-op or trade away the side-view improvement.
    assert.equal(d.accepted,true,'the P-GL-001 multi-view correction should pass its guards');
    assert.ok(d.after.sideRms<d.before.sideRms*0.75,
        'side-view reference residual must materially improve for this benchmark');
    assert.ok(d.after.head<d.before.head && d.after.waist<d.before.waist,
        'both head and waist contact distances must improve for this benchmark');
    const baseline=fit.autoFit(pose,'ik'),candidate=fit.autoFit(pose,'multi');
    assert.ok(baseline && candidate);
    if(d.accepted){
        assert.notDeepEqual(baseline.figures,candidate.figures);
        assert.ok(d.after.sideRms<=d.before.sideRms-1);
        assert.ok(d.after.frontRms<=Math.max(d.before.frontRms+4,d.before.frontRms*1.20));
        for(const [metric,tolerance] of [['head',0.04],['waist',0.04],['feet',0.035]])
            assert.ok(d.after[metric]<=d.before[metric]+tolerance,metric+' constraint regressed');
    }else{
        assert.deepEqual(baseline.figures,candidate.figures,
            'an unqualified multi-view result must preserve the front fit');
    }
});

test('default mode remains identical for other poses', () => {
    const other = getPose('P-GL-002');
    assert.ok(other);
    assert.deepEqual(fit.autoFit(other, 'default'), fit.autoFit(other));
    assert.deepEqual(fit.autoFit(other, 'ik'), fit.autoFit(other), 'experimental fit cannot modify any other pose');
    assert.deepEqual(fit.autoFit(other, 'multi'), fit.autoFit(other), 'multi-view fit remains P-GL-001-only');
});

test('comparison is opt-in for P-GL-001 only and callback is forwarded by 3D viewer', async () => {
    const [route,viewer,client] = await Promise.all([
        readFile(new URL('../src/app/api/fits/[code]/route.ts', import.meta.url), 'utf8'),
        readFile(new URL('../src/lib/rig/viewer.js', import.meta.url), 'utf8'),
        readFile(new URL('../src/hooks/client/useRigViewer.ts', import.meta.url), 'utf8')
    ]);
    assert.match(route, /code === 'P-GL-001' \? new URL\(request\.url\)\.searchParams\.get\('fitSource'\) : null/);
    assert.match(client, /onCompareFit: pose\.code === 'P-GL-001'/);
    assert.match(client, /onRefineFit: pose\.code === 'P-GL-001'/);
    assert.match(client, /onMultiFit: pose\.code === 'P-GL-001'/);
    assert.match(viewer, /async open\(\{[^}]*onCompareFit[^}]*\}\)/);
    assert.match(viewer, /showRig\(ov, \{ code, title:.*figures, onSave, onRefit, onCompareFit,/);
    assert.match(viewer, /onCompareFit \? '<button data-p="compare-mp"/);
    assert.match(viewer, /onRefineFit \? '<button data-p="compare-ik"/);
    assert.match(viewer, /onMultiFit \? '<button data-p="compare-multi"/);
    assert.match(viewer, /showRig\(ov, \{ code, title:.*figures, onSave, onRefit, onCompareFit, onRefineFit,/);
    assert.match(viewer, /showRig\(ov, \{ code, title:.*figures, onSave, onRefit, onCompareFit, onRefineFit, onMultiFit,/);
});
