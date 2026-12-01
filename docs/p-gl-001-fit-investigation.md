# P-GL-001 — fit source disagreement investigation

## Report (2026-11-30)

The reference drawing shows an S-curve standing pose with one hand over the head and the other hand resting on the waist. In two screenshots from the deployed Pose Wardrobe viewer, the generated mannequin misses both hand placements and the lateral pelvis/torso shift. Rotating the camera did not resolve the mismatch.

**This is a known failure example, not a validated fix.** The screenshot was supplied in conversation; no image has been added to this repository.

## Source data evidence

The repo contains two different pose-detection result files:
- `data/fits/autofit.json` (MediaPipe-based)
- `data/fits/dwfit.json` (DW-based)

At `P-GL-001`, the front-view image landmarks for the raised arm disagree:

| Location | MediaPipe normalized | DW normalized | 900×1200 displacement |
|---|---|---|---|
| Front, raised-arm wrist (index 15) | (0.5188, 0.1557), confidence 0.756 | (0.5305, 0.2505), confidence 0.23 | **114 px** |
| Side, same wrist | (0.5392, 0.3175), confidence 0.238 | (0.4947, 0.1098), confidence 0.16 | **252 px** |
| Front, other wrist (index 16) | (0.3895, 0.3735), confidence 0.942 | (0.3943, 0.3684), confidence 0.52 | **7 px** |

The default `scoreSource()` function uses DW for a whole view when it passes `autoOk()`, even when its whole-view confidence is lower or specific joint coordinates differ greatly. It is **not yet established** that this is the only cause of the visible 3D error: landmark → joint rotation, camera assumptions, body proportion differences, and multiple generated viewpoints may also contribute.

Run the reproducible disagreement report on a local repo clone:

```sh
node scripts/fit-source-diff.mjs P-GL-001
```

The reported pixel distances are **differences between two detectors**, not measured 3D fitting errors.

## Safe A/B comparison mode (prototype)

This experiment adds a P-GL-001-only switch. For all other catalogue poses, and for the normal P-GL-001 view, the existing fitting algorithm is unchanged.

1. Check out and run this **experimental branch**, not the production Cloudflare Workers deployment.
2. Open **P-GL-001 → 3D rig & export → Pose**.
3. Click **Compare raw MediaPipe (test)**. This creates a rig **directly from the front-view MediaPipe world landmarks**, bypassing the normal multi-view candidate scoring/selection step. It replaces the **currently displayed** fit only; it is not saved until the existing **Save pose to library** is clicked.
4. Compare body lean, hands, elbows, feet, and camera from the original drawing. Use **Re-fit from drawing** to reset to the prior fitted pose.
5. Document whether the alternative is **better, worse, or unchanged**. Save a correction JSON only if the rendered pose itself is acceptable.

The opt-in API is `GET /api/fits/P-GL-001?fitSource=mediapipe`. The no-query endpoint keeps the current behavior. The diagnostic is intentionally limited to this one pose.

### Reproduction / regression checks

The first preview validation found two defects: the comparison callback was not forwarded by `RigViewer.open()` to `showRig()`, and the alternate scoring mode produced exactly the same final rig. Both code paths are now changed. Run `node --test tests/fit-source-diff.test.mjs tests/fit-mode-integration.test.mjs`; the integration test loads the **real** `autofit.js` and `engine.js` against the checked-in P-GL-001 fit data, asserts different final joint rotations and >2cm of wrist/hip/leg displacement in FK, and statically checks the callback chain and P-GL-001-only API gate. This is not a visual correctness test.

Note: the raw MediaPipe result is an intentionally *different candidate*, not a claim that MediaPipe is more accurate than the default. The body can still be wrong; the experiment identifies where to investigate next.

### What still needs verification

- Real browser test of the comparison button, no accidental save, and ability to restore the baseline
- Which detector's joints match the **actual illustrated** pose per angle (confidence alone does not decide this)
- Whether the automatic pose rotations and exported GLB/BVH reproduce the intended hand and hip placements
- No effect to non-test poses

**Do not merge a new detection-selection policy across 288 poses until the above checks pass.**


## Experimental front-view constrained joint fit (2026-11-30)

After the visual preview of raw MediaPipe, the user confirmed that pose **changed but did not match the drawing**. In response, PR #2 now includes an **opt-in P-GL-001-only** 2D-constrained 3D joint fit. This is a coordinate-descent optimisation over a **fixed-length FK skeleton**, using detected front 2D shoulder/elbow/wrist/hip/knee/ankle positions, soft regularisation of joint rotations, bounded per-joint changes, and a specific pelvis-versus-shoulder lateral-offset term. It does not treat independently fitted landmark positions as valid 3D bone lengths.

**Local preview test**: Open P-GL-001 → 3D rig & export → Pose → **Try 2D joint fit (test)**. The older buttons **Re-fit from drawing** and **Compare raw MediaPipe (test)** remain available. This only replaces the *currently visible* pose; no browser library correction is saved unless **Save pose to library** is explicitly clicked. Do **not** save this experimental pose unless its real visual quality is approved.

The new endpoint is `GET /api/fits/P-GL-001?fitSource=ik`, only enabled for that pose. All other pose IDs, default endpoints and the existing production `main` remain untouched.

### P-GL-001 numerical verification (front, 900×1200 detected landmarks)

| Metric | Baseline auto | Raw MediaPipe | Constrained fit |
|---|---:|---:|---:|
| 12-joint weighted front RMS reprojection | 41.4 px | 34.6 px | **15.7 px** |
| Raised-arm elbow (elL) | 86.8 px | 66.0 px | **19.4 px** |
| Raised-arm wrist (wrL) | 57.2 px | 62.8 px | **23.5 px** |
| Opposite wrist (wrR) | 45.6 px | 34.0 px | **5.7 px** |
| Lateral hip-centre − shoulder-centre offset | +2.4 px | −23.5 px | **−21.3 px** |
| Detected reference lateral offset | −17.6 px | −17.6 px | **−17.6 px** |

Computed by `node scripts/rig-reprojection-report.mjs P-GL-001`. The reference points are **MediaPipe's automatically detected 2D joints, not manually confirmed ground truth**. Thus, a lower score proves only a better match to *those estimated points in the front projection*, not anatomical plausibility or consistency with other angles. Inspect shoulder elevation, arms, pelvis, side view, knee bends and feet carefully. This is **not yet a production pose correction**.

### Acceptance criteria before promoting any correction

- The preview has the new button, which visibly changes P-GL-001 while leaving the normal view unchanged
- The joint positions and S-curve look better from the front **and remain plausible from the side**; no unnatural twist, foot hover or intersections
- The manual browser save is not silently overwritten; `Re-fit from drawing` restores the original
- P-GL-002 and other poses show no new button and remain unchanged
- The tested pose can round-trip through GLB/BVH in target software before those exports are deemed accurate

**Status**: numerical regression tests pass; real-browser visual acceptance of this new constrained fit remains **pending**.

## P-GL-001: guarded front + side joint refinement (2026-12-01)

The 2026-11-30 screenshot review found the front-only `Try 2D joint fit (test)` still had implausible arms/waist/leg relationships when viewed from the side and back. This is now a **separate opt-in experiment** (the previous raw MediaPipe and front-only modes remain unchanged):

- **`Try 3D multi-view (test)`** inside the Pose panel on **P-GL-001 only**. `GET /api/fits/P-GL-001?fitSource=multi` selects this mode.
- It starts from the established front 2D IK fit, then chooses one fixed side-view camera hypothesis among yaw +90/-90 and left/right joint correspondence. It optimizes **the same FK skeleton's joint rotations** against the front and the chosen side 2D detections (rather than stretching bones separately).
- It also penalizes large gaps between the raised hand and the top of the head, the other hand and waist, unequal foot-sole heights, and unnatural deviations from the seed rotations. Each joint's additional rotation is bounded.
- **Conservative acceptance gate:** if side RMS does not improve by at least 1px, if front RMS rises by more than the allowed limit, or if head/waist contact or foot-height difference worsens outside tolerances, **return the unchanged front 2D fit**. The gate prevents bad automated promotion; it does not prove anatomical correctness.
- Nothing is written to the browser pose library unless the user explicitly clicks **Save pose to library**. Do not save either experimental output before visual acceptance. Existing 288 catalogue poses, URLs, categories and `main` have not changed.

### Reproducible diagnostic (real P-GL-001 reference data)

The regression test `tests/fit-mode-integration.test.mjs` invokes the actual `autofit.js`/rig FK with checked-in fit data and logs the results. It also asserts a material side-view and contact improvement for this benchmark; all other pose IDs must remain unaffected.

| Indicator | Front-only constrained fit | Guarded multi-view fit |
|---|---:|---:|
| Front 12-joint reprojection RMS | 15.7px | 16.3px |
| Side 12-joint reprojection RMS | 83.8px | **44.1px** |
| Raised hand-to-head-top gap | 0.269m | **0.221m** |
| Other hand-to-waist gap | 0.182m | **0.071m** |
| Difference between left/right sole heights | 0.035m | **0.028m** |
| Selected side correspondence | — | yaw +90°, no left/right swap |

**Measurement qualifications**: the 2D detections are automatic, the two drawings are not known to have been generated from the same 3D pose, and the per-view pixel alignment independently fits scale and translation. These metrics cannot establish real 3D reconstruction accuracy. The head gap remains **22cm**, which is too large to conclude a convincing head-touch gesture. The side residual remains **44px**. This is an experimental improvement, **not a production-ready correction**.

### Next decision

1. Run the latest PR branch as a separate preview Worker, not production.
2. Open P-GL-001 and select **Pose → Try 3D multi-view (test)**. Compare *front, side and rear*, with head and waist contact and foot support visible.
3. Record whether the new pose is visibly better. If it is still unconvincing, do not enable it for other poses; investigate head/waist contact IK and whether the side drawing is inconsistent with the front.
4. Only after real-view acceptance, assess GLB/BVH export and import integrity in the target tool before any PR merge.

Status: code and numerical CI checks can pass; **real 3D visual acceptance is still pending**.

## 2026-12-01 user preview: multi-view version visually **REJECTED**

User supplied four actual preview screenshots: approximate front, side, rear and oblique rotations. The preview displayed `Try 3D multi-view (test)`, confirming deployment of the experimental controls. Observed failures: raised hand crosses the face/neck rather than resting naturally on top of the head; shoulder/arm depth and back silhouette are implausible; body S-curve and leg placements do not resemble the reference drawing. **Not suitable for a pose reference. Do not save, promote or merge.**

Why the old green CI was misleading:
- The numerical objective measures reprojection to automatic MediaPipe points, not human-verified anatomy.
- The side-view yaw and left/right mapping were selected from the already-bad initial fit. The five drawings are not verified as coherent projections of the same 3D model.
- The previous acceptance check tested *relative improvement*. It passed with a hand-to-head gap of **0.221 m** (22 cm) — an unacceptable contact for this gesture.
- The two feet's relative height is not a complete contact or balance test; tests also did not detect shoulder/arm penetration or incorrect silhouette.

**Containment patch**: for P-GL-001 only, require the final raised-hand/head and other-hand/waist gaps to each be <=0.12 m in addition to the old relative checks. This is a necessary guard, **not** proof of pose plausibility. This known-bad candidate is now rejected and the existing front-only fit is retained. The UI indicates rejection instead of silently showing an identical pose. Regression test must preserve this failure classification. No change to other 287 poses, main, or production deployment.

**Strategy change**: stop tuning the same reprojection-only objective. Next, establish one manually verified 3D master pose (head touch, waist touch, S-line and foot placements) in a real pose editor, and validate its front/side/back views *before* using it as a template or training/optimization target. Compare that baseline with alternative pose-estimation/rigging approaches. Keep the 2D library and the JSON correction mechanism as independent useful assets. Do not assume every reference set is one physically consistent 3D pose.
