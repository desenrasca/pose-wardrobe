# Localization notes — C: app screens `src/app/(library)/**`

Scope only: poses / costumes / boards / collections / my-poses / pose-from-image / studio screens, components and hooks. No changes to `src/app/api`, `src/lib`, `src/components`, or root app files. Logic, identifiers, URLs and localStorage keys untouched — all edits were exact-match string replacements (each verified by occurrence count) plus two sentence restructures noted below.

## Files changed (37)

- boards: `boards/[board]/components/BoardScreen.tsx`, `boards/[board]/page.tsx`
- collections: `collections/[collection]/content.ts`, `collections/[collection]/page.tsx`
- costumes: `costumes/components/CostumesScreen.tsx`, `costumes/components/useCostumesScreen.ts`, `costumes/page.tsx`
- poses: `poses/components/PosesScreen.tsx`, `poses/components/usePosesScreen.ts`, `poses/page.tsx`
- my-poses: `my-poses/components/MyPosesScreen.tsx`, `my-poses/components/useMyPosesScreen.ts`, `my-poses/page.tsx`
- pose-from-image: `pose-from-image/components/PoseFromImageScreen.tsx`, `pose-from-image/components/usePoseFromImageScreen.ts`, `pose-from-image/page.tsx`
- studio: `studio/page.tsx`, `studio/components/` — ChatList, ChatTurn, Composer, DriveAskDialog, DriveSettings, GalleryPanel, ImageSettingsDialog, ImageViewer, ModelField, ModelPanel, NegativePromptDialog, PickerDialog, PuterAccount, StudioResults, StudioScreen, useModelPanel, usePickerDialog, useScenePhoto, useStudioScreen

Approx. 190 user-visible strings translated (headings, buttons, placeholders, aria-labels, toasts, empty states, page metadata titles).

## Sentence restructures (grammar, not just word swaps)

- `ChatTurn.tsx` status line: "Making N images… / Made X of Y with S." → 「N 枚の画像を生成中… / S で Y 枚中 X 枚を生成しました。」
- `useStudioScreen.ts` dropped-references note: "…takes N reference images, so A and B were left out." → 「…は参照画像を最大 N 枚まで受け取るため、A、B は除外されました。」 Dropped-item fragments also translated (モデル写真 N 枚 / 衣装 / 深度マップ / 環境写真 / ポーズ N 件）.
- Count nouns converted to Japanese counters （枚 / 件） in ChatList, GalleryPanel, PickerDialog, StudioScreen footnote, Composer generate aria-label.

## Left in English (with reason)

- **Default prompt body / default negative prompt body**: untouched (model-facing, rule 2). The negative prompt value comes from `src/lib/catalogue/negativePrompt` (out of scope) — only the dialog's labels/description around it were translated.
- **`composePrompt` inputs in `useStudioScreen.ts`**: `angle: 'Rendered'` and `angleName(angle)` passed to the prompt composer stay English (they end up in the generated prompt). The user-visible attachment label in the same file now uses the Japanese angle name (`angle` jp string / 深度マップ） instead.
- **Provider / product names**: Puter, Cloudflare Workers AI, Google Drive, Gemini etc. kept as-is (rule 2). "AI Library" kept as-is, incl. the Drive folder name reference.
- **Rig-viewer control names** quoted in the MyPoses empty-state text ("3D rig & export", "Pose", "Mirror pose", "Vary pose", "Save as new pose"): kept in English because those buttons live in `src/lib` rig viewer (out of scope) and the text must match what the user sees there. If the rig viewer is localized later, update this sentence too.
- **Catalogue data strings**: pose/costume names, group names (`group.name`, `cls`, `colourName()`, `itemTitle()`, MyPoses view `label`s) render from the data layer / `src/lib` helpers — no `nameJa`/`clsJa` fields existed in the data layer at the time of this pass, so nothing to switch in-scope; titles fall back to data values as provided. (Composer angle chips now display the ANGLES `jp` field — 正面/上から/下から/横/斜め — instead of `en`.)
- **`withNegative`'s "Avoid: " prefix** in `useStudioScreen.ts`: kept English — it is appended to the model-facing prompt text.
- **Technical literals**: `API` terms partially localized (APIキー/APIトークン/アカウントID/ベースURL); model IDs, preset labels, file extensions (.glb/.bvh), "3D", aspect ratios unchanged.
- **ModelPanel description placeholder**: translated to a Japanese example sentence. Ambiguous case: it is only a placeholder hint (no value is sent unless typed), but users may copy its style into a prompt-facing field. Flagged for review.
- `ChatTurn.tsx` empty-message fallback ("Generate with these references.") translated — it renders as the user's message bubble when the message is empty; it is display-only in that spot but the same string pattern could be prompt-adjacent elsewhere (out of scope).

## Verification

- All replacements applied via counted exact matches (0 unresolved after fixes).
- All 50 files under `src/app/(library)` pass TypeScript `transpileModule` syntax check with no errors. Full `tsc --noEmit` / build not run: dependencies are not installed in this fork checkout.
