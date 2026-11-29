import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRigCorrection, parseRigCorrection, parseRigCorrectionsMap } from '../src/lib/rig/poseCorrection.ts';

const base = {
    version: 1,
    code: 'P-GL-001',
    savedAt: '2026-11-29T00:00:00.000Z',
    figures: [{ at: [0, 0], rot: { root: [0, 20, 0], shL: [30, 0, 0] } }]
};

test('valid single-person correction is cloned and retains its joint rotations', () => {
    const copy = parseRigCorrection(base, 'P-GL-001', 1);
    assert.deepEqual(copy, base);
    copy.figures[0].rot.root[1] = 99;
    assert.equal(base.figures[0].rot.root[1], 20);
});

test('multi-person corrections round-trip without losing per-person positions', () => {
    const payload = makeRigCorrection('P-GL-002', [
        { at: [-0.3, 0, 0.2], rot: { hipL: [10, 0, 0] } },
        { at: [0.3, 0, -0.2], rot: { hipR: [-10, 0, 0] } }
    ]);
    assert.equal(parseRigCorrection(JSON.parse(JSON.stringify(payload)), 'P-GL-002', 2).figures.length, 2);
});

test('wrong pose and wrong figure count are rejected', () => {
    assert.throws(() => parseRigCorrection(base, 'P-GL-099'), /別のポーズ/);
    assert.throws(() => parseRigCorrection(base, 'P-GL-001', 2), /人数|人物の数/);
});

test('malformed and unknown joints are rejected', () => {
    assert.throws(() => parseRigCorrection({ ...base, figures: [{ at: [0, 0], rot: { shL: [NaN, 0, 0] } }] }), /不正/);
    assert.throws(() => parseRigCorrection({ ...base, figures: [{ at: [0, 0], rot: { typoBone: [1, 2, 3] } }] }), /未対応/);
    assert.throws(() => parseRigCorrection({ ...base, version: 9 }), /形式|バージョン/);
    assert.throws(() => parseRigCorrection({ ...base, figures: [] }), /人物/);
});

test('shared manual map checks pose keys', () => {
    assert.deepEqual(parseRigCorrectionsMap({ 'P-GL-001': base })['P-GL-001'], base);
    assert.throws(() => parseRigCorrectionsMap({ 'P-GL-999': base }), /別のポーズ/);
});
