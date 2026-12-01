import * as THREE from 'three';

// The existing viewer already has these bone names, so IK can remain an
// editing-only operation without altering the original 288 fit records.
export const IK_CHAINS = Object.freeze({
    wrL: ['shL', 'elL', 'wrL'],
    wrR: ['shR', 'elR', 'wrR'],
    anL: ['hipL', 'knL', 'anL'],
    anR: ['hipR', 'knR', 'anR']
});

const EPS = 1e-8;
const at = bone => bone.getWorldPosition(new THREE.Vector3());

function valid(v) {
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
}

// Pole vector is computed from the starting bend and held for one drag. It
// prevents the elbow/knee from unpredictably switching sides while dragging.
export function initialBendPole(base, hinge, end, preferred) {
    const start = at(base), middle = at(hinge), tip = at(end);
    const axis = tip.clone().sub(start);
    if (axis.lengthSq() < EPS) return new THREE.Vector3(0, 0, 1);
    axis.normalize();

    let pole = middle.clone().sub(start).addScaledVector(axis, -middle.clone().sub(start).dot(axis));
    if (pole.lengthSq() < EPS) {
        pole = preferred?.clone() ?? new THREE.Vector3(0, 0, 1);
        pole.addScaledVector(axis, -pole.dot(axis));
    }
    if (pole.lengthSq() < EPS) {
        pole = new THREE.Vector3(1, 0, 0);
        pole.addScaledVector(axis, -pole.dot(axis));
    }
    if (pole.lengthSq() < EPS) {
        pole = new THREE.Vector3(0, 1, 0);
        pole.addScaledVector(axis, -pole.dot(axis));
    }
    return pole.normalize();
}

function turnBoneWorld(bone, from, to) {
    if (from.lengthSq() < EPS || to.lengthSq() < EPS) return;
    const worldChange = new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
    const parentWorld = bone.parent ? bone.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
    const localChange = parentWorld.clone().invert().multiply(worldChange).multiply(parentWorld);
    bone.quaternion.premultiply(localChange).normalize();
    bone.updateWorldMatrix(true, true);
}

// Analytic two-bone IK: fixed limb lengths and a stable bend direction.
// Operates directly on the Three.js bones used by the skinned mannequin.
// It never edits the body proportions, world-space bone positions or library.
export function solveTwoBoneIK(base, hinge, end, target, poleHint) {
    if (!base || !hinge || !end || !valid(target)) return { ok: false, reason: 'invalid-input' };
    if (hinge.parent !== base || end.parent !== hinge) return { ok: false, reason: 'invalid-chain' };

    base.updateWorldMatrix(true, true);
    const start = at(base), middle = at(hinge), tip = at(end);
    const upper = middle.distanceTo(start), lower = tip.distanceTo(middle);
    if (upper < EPS || lower < EPS) return { ok: false, reason: 'zero-length-chain' };

    const aim = target.clone().sub(start);
    const requestedDistance = aim.length();
    // At the shoulder/hip itself there is no target direction. Use the current
    // limb axis as a direction but retain the original zero requested distance.
    if (aim.lengthSq() < EPS) aim.copy(tip).sub(start);
    if (aim.lengthSq() < EPS) aim.set(0, 1, 0);
    const direction = aim.normalize();
    const tiny = Math.min(0.002, upper * 0.01, lower * 0.01);
    const minDistance = Math.abs(upper - lower) + tiny;
    const maxDistance = upper + lower - tiny;
    const distance = Math.min(maxDistance, Math.max(minDistance, requestedDistance));
    const goal = start.clone().addScaledVector(direction, distance);

    let pole = poleHint?.clone() ?? initialBendPole(base, hinge, end);
    pole.addScaledVector(direction, -pole.dot(direction));
    if (pole.lengthSq() < EPS) {
        pole = initialBendPole(base, hinge, end, new THREE.Vector3(0, 0, 1));
        pole.addScaledVector(direction, -pole.dot(direction));
    }
    if (pole.lengthSq() < EPS) {
        pole.set(0, 0, 1).addScaledVector(direction, -direction.z);
    }
    if (pole.lengthSq() < EPS) {
        pole.set(1, 0, 0).addScaledVector(direction, -direction.x);
    }
    pole.normalize();

    const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
    const height = Math.sqrt(Math.max(0, upper * upper - along * along));
    const bendTarget = start.clone().addScaledVector(direction, along).addScaledVector(pole, height);

    turnBoneWorld(base, middle.clone().sub(start), bendTarget.clone().sub(start));
    const newMid = at(hinge), newTip = at(end);
    turnBoneWorld(hinge, newTip.sub(newMid), goal.clone().sub(newMid));

    return {
        ok: true,
        clamped: Math.abs(distance - requestedDistance) > 0.0001,
        error: at(end).distanceTo(goal)
    };
}
