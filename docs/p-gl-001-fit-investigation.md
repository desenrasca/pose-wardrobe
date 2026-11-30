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
