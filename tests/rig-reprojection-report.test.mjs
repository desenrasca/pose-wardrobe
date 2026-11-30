import test from 'node:test';
import assert from 'node:assert/strict';
import { frontRigReport } from '../scripts/rig-reprojection-report.mjs';

test('P-GL-001 has measured front joint projections for both modes', async()=>{
    const r=await frontRigReport('P-GL-001');
    assert.equal(r.code,'P-GL-001');
    for(const mode of ['default','mediapipe','ik']){
        const x=r.modes[mode];
        assert.ok(Number.isFinite(x.rmsPx) && x.rmsPx>=0);
        assert.equal(x.joints.length,12);
        assert.ok(Number.isFinite(x.targetHipMinusShoulderXpx));
        assert.ok(x.joints.every(j=>Number.isFinite(j.errorPx)&&j.errorPx>=0));
    }
    assert.notDeepEqual(r.modes.default.joints,r.modes.mediapipe.joints);
    assert.ok(r.modes.ik.rmsPx < r.modes.mediapipe.rmsPx, `2D fit should lower front-joint residual: ${r.modes.ik.rmsPx} vs ${r.modes.mediapipe.rmsPx}`);
});
