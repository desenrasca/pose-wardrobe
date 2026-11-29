# Rig corrections (non-destructive, per-pose)

This feature preserves all existing reference images, pose IDs, categories, and the automatic fitting pipeline. It does **not** automatically correct the accuracy of the existing 288 rig fits.

## Fix a pose

1. Open a catalogue pose and select **3D rig & export**.
2. Turn on **Pose**, compare the rig with the reference drawing, adjust the joints.
3. Click **Save pose to library** to preserve it in the current browser, as before.
4. Click **修正JSONを書き出す** to download `P-…-rig-correction.json` (a portable, versioned copy).
5. On another device, open the **same pose** and use **修正JSONを読み込む**. It validates the pose code, joint names and figure count, then stores the imported pose in that browser.

The import never overwrites another pose. Bad or incompatible JSON displays an error instead of being applied.

## Store a verified correction in GitHub

On a checkout of your own fork, with Node.js >=24:

```sh
node --experimental-strip-types scripts/merge-rig-correction.mjs ~/Downloads/P-GL-001-rig-correction.json
git diff -- data/fits/manual.json public/data-static/fits/manual.json
```

Review the diff and commit the **two matching** `manual.json` files to a feature branch. They are the shared correction catalogue for Node and Cloudflare deployments respectively. No correction is included yet (both files start with `{}`).

On page load `GET /api/fits/:code` uses a valid shared manual correction for that code *if the person count matches*; otherwise it falls back to the original automatic or stock pose. A browser-local saved rig retains highest priority, so previous personal edits are not lost. If you do not see a shared correction, check whether the browser already has a saved rig for that pose.

### Precedence

1. Browser-local saved rig (`LibraryState.rigs`)
2. Verified shared correction (`data/fits/manual.json` / `public/data-static/fits/manual.json`)
3. Existing `autoFit` result
4. Existing stock pose

Corrections contain `{version:1, code, savedAt, figures:[{at,rot}]}`. They contain **no reference images**. The parser requires known joint names, finite numbers, a valid version and matching pose code; imported files must also match the original figure count.

## Checks

```sh
node --experimental-strip-types --test tests/poseCorrection.test.mjs
pnpm typecheck
```

For each corrected pose, additionally inspect front / side / above views and export both GLB and BVH; re-import into Blender or the target tool to compare the pose. The unit tests only check the correction-data contract, not 3D/GLB/BVH fidelity.

**Existing project typecheck limitation (observed in GitHub Actions):** a clean checkout currently fails `pnpm typecheck` on unresolved `@opennextjs/cloudflare` imports and missing generated Next.js `PageProps`/`LayoutProps`/`RouteContext` types. The new correction-specific unit tests pass; the dedicated PR workflow is therefore scoped to those tests and JavaScript syntax checks. Do not interpret that green check as a full application build or runtime verification. Fixing the pre-existing typecheck baseline should be a separate change.

### Known limitations and future work

- Browser-local corrections are **not automatically pushed to GitHub**. Export and merge are deliberate separate steps.
- There is not yet a screen for reviewing or resetting a local override independently.
- Existing automatic fitting can be inaccurate because the five drawings may not be geometrically consistent, and the rig is simplified. This phase does not change IK, rig topology, MediaPipe, or 3D estimation.
- Once the manual-correction workflow is validated, test problematic poses and prioritize IK, collision/contact constraints, and GLB/BVH round-trip validation.
