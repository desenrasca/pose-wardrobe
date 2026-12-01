import test from 'node:test';
import assert from 'node:assert/strict';
import { compareSourceDetections } from '../scripts/fit-source-diff.mjs';

test('P-GL-001 sources strongly disagree on the raised-arm wrist in front view', () => {
    const list = compareSourceDetections('P-GL-001');
    const front = list.find(x => x.view === '正面' && x.joint === 'wrist_L');
    assert.ok(front, 'P-GL-001 must have two front-view detection sources');
    assert.ok(front.distancePx > 100 && front.distancePx < 130);
    assert.ok(front.mpConfidence > front.dwConfidence);
});

test('P-GL-001 side view has additional major source disagreement', () => {
    const side = compareSourceDetections('P-GL-001').find(x => x.view === '横' && x.joint === 'wrist_L');
    assert.ok(side && side.distancePx > 200);
});

test('unknown pose has no comparison data', () => {
    assert.deepEqual(compareSourceDetections('P-NOT-FOUND'), []);
});
