# Wrist / ankle IK editing (prototype)

This feature adds a **manual editing tool**, not another automated pose-estimation method.

## Scope

- The 288 pose drawings, categories, pose IDs and auto-fits remain unchanged.
- Works with the current mannequin skeleton; no new model or runtime dependency.
- The existing **Rotate** joint gizmo and **Save pose to library** continue to work.
- Wrist and ankle only: `wrL/wrR` move the shoulder + elbow, `anL/anR` move the hip + knee.
- Bone lengths are fixed. Unreachable targets clamp to the limb's maximum reach; no stretching.
- The bend direction is frozen at the start of each drag, reducing sudden elbow/knee flips.
- **Undo last IK** restores the rig state immediately before the latest IK drag; it is not an unlimited history.
- Rotation edits and IK edits are **not saved automatically**.

## How to test on P-GL-001

1. Deploy this *new* branch to the existing **preview** Worker (never the production Worker).
2. Open P-GL-001 → `3D rig & export` → `Pose`.
3. Select a blue wrist or ankle joint point, then click **IK Move wrist/ankle**.
4. Use the world-space translation arrows to position the selected joint. The adjacent elbow/knee moves while preserving the limb lengths.
5. Use the **Front / Side / Back** camera buttons and orbit to check the depth and bending direction. The view is still fully rotatable.
6. Click **Rotate** to adjust the bend/shoulder or hip orientation. Then select the next wrist or ankle and use IK again.
7. Click **Undo last IK** to undo the most recent IK drag. Only after visually accepting a pose, click **Save pose to library**.
8. Click **Export correction JSON** to download a portable `P-GL-001-rig-correction.json` file. Share it for review or use it with the separate draft correction-import workflow in PR #1. This export does **not** push changes to GitHub or overwrite the browser-stored pose.

For P-GL-001 the intended *manual* constraints are the raised hand on top of the head, the other hand on the waist, a sideways pelvis offset, an anatomically reasonable shoulder and elbow bend, and supported feet. The current simplified rig has no automatic hand-object contact or full-body balance solver. **Do not assume this tool will create the correct pose automatically.** 

## Verification

```sh
pnpm install --frozen-lockfile
node --test tests/limb-ik.test.mjs
```

The tests verify target reachability, fixed bone lengths, clamping, repeated drags and invalid inputs using real Three.js bones. They do not validate 3D GUI behaviour, Blender export, or subjective visual correctness. Confirm these separately before merging.

## Known limitations / follow-up

- IK is a local two-bone solution; pelvis / spine / whole-body balance is still manual rotation.
- Wrist moves preserve the existing hand rotation; exact palm contact requires additional wrist rotation.
- The chosen bend plane derives from the original elbow/knee configuration and can be wrong if the source pose is badly estimated. Rotate the arm/leg first to establish a useful bending direction.
- The existing automatic collision adjustment and grounding during full rig rebuild may affect manually positioned arms. Check after resizing/reopening.
- Saved rigs live in the current browser's storage. This branch adds **export only** of the same version-1 correction JSON schema as draft PR #1. Import and GitHub catalogue merging are **separate** and not yet merged into this branch.
- Begin with a single P-GL-001 manual master pose, review from multiple angles, then use it as a comparison baseline. Generalization to all 288 poses is intentionally out of scope.
