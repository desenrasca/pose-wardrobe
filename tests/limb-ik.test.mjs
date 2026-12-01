import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { IK_CHAINS, initialBendPole, solveTwoBoneIK } from '../src/lib/rig/limbIK.js';

function chain(a=1,b=1) {
    const base=new THREE.Bone(), hinge=new THREE.Bone(), end=new THREE.Bone();
    hinge.position.set(a,0,0);
    end.position.set(b,0,0);
    base.add(hinge);hinge.add(end);
    base.updateWorldMatrix(true,true);
    return {base,hinge,end};
}
const pos=b=>b.getWorldPosition(new THREE.Vector3());
const localLen=b=>b.position.length();

test('the editor supports only wrist/ankle pairs (no change to catalogue)',()=>{
    assert.deepEqual(Object.keys(IK_CHAINS).sort(),['anL','anR','wrL','wrR']);
});

test('two bone IK reaches an in-range 3D target and keeps both bone lengths',()=>{
    const {base,hinge,end}=chain(1,1);
    const before=[localLen(hinge),localLen(end)];
    const target=new THREE.Vector3(1,1,0.3);
    const pole=initialBendPole(base,hinge,end,new THREE.Vector3(0,0,1));
    const result=solveTwoBoneIK(base,hinge,end,target,pole);
    assert.equal(result.ok,true);
    assert.equal(result.clamped,false);
    assert.ok(pos(end).distanceTo(target)<0.001,`IK tip error ${pos(end).distanceTo(target)}`);
    assert.deepEqual([localLen(hinge),localLen(end)],before);
    assert.ok([base,hinge,end].every(b=>[b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w].every(Number.isFinite)));
});

test('far-away targets are clamped without stretching or making NaN quaternions',()=>{
    const {base,hinge,end}=chain();
    const result=solveTwoBoneIK(base,hinge,end,new THREE.Vector3(10,0,0),new THREE.Vector3(0,1,0));
    assert.equal(result.ok,true);
    assert.equal(result.clamped,true);
    assert.ok(Math.abs(pos(end).length()-2)<0.005);
    assert.equal(localLen(hinge),1);
    assert.equal(localLen(end),1);
});

test('repeated drag targets remain reachable without moving the base',()=>{
    const {base,hinge,end}=chain(0.5,0.6);
    const pole=initialBendPole(base,hinge,end,new THREE.Vector3(0,0,1));
    const targets=[new THREE.Vector3(0.6,0.2,0.1),new THREE.Vector3(0.4,0.3,0.2),new THREE.Vector3(0.5,-0.1,0.4)];
    for(const target of targets){
        const res=solveTwoBoneIK(base,hinge,end,target,pole);
        assert.equal(res.ok,true);
        assert.ok(pos(end).distanceTo(target)<0.002);
        assert.ok(pos(base).length()<1e-8);
    }
});

test('invalid chain, zero length and invalid coordinates fail without rotating anything',()=>{
    const {base,hinge,end}=chain();
    const q=base.quaternion.clone();
    assert.equal(solveTwoBoneIK(base,hinge,end,new THREE.Vector3(NaN,0,0)).ok,false);
    assert.ok(base.quaternion.equals(q));
    assert.equal(solveTwoBoneIK(hinge,base,end,new THREE.Vector3(1,1,0)).ok,false);
    const short=chain(0,1);
    assert.equal(solveTwoBoneIK(short.base,short.hinge,short.end,new THREE.Vector3(1,1,0)).ok,false);
});
