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
