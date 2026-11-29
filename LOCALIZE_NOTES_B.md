# Localization notes — B (library components / site frame / client hooks)

Scope: `src/components/library/**`, `src/components/site/**`, `src/hooks/client/**`.
Approx. 110 user-visible strings translated to Japanese.

## Files changed

Components (`src/components/library/`):
- BoardMenu.tsx — ボードに追加 / 新しいボード…
- BrowserToolbar.tsx — sort labels （番号/名前/シャッフル), search placeholders, aria labels, angle toggle now renders `entry.jp` （正面/上から/下から/横/斜め）, View menu （表示/サムネイルサイズ/左右反転/色を反転/コントラスト/色合い/表示をリセット), 比較 button
- CompareDialog.tsx — title 比較
- CostumeInspector.tsx — labels/buttons; category now renders `costume.cat` (Japanese) instead of `catName`; keyword badges and image alt use Japanese labels from `data/words-ja.json` (link values `?words=` stay English)
- ItemCard.tsx — compare aria labels; "rig" badge → リグ
- ItemGrid.tsx — aria-label アイテム
- ItemInspector.tsx — 詳細 / 何も選択されていません + guidance text
- LibraryShell.tsx — ライブラリ， menu aria label
- LibrarySidebar.tsx — section/button/aria labels, 利用規約/プライバシー, アダルトカテゴリを表示. NOTE: the `section.title === 'Boards'` check was updated to `'ボード'` to match the translated section title from useLibrarySidebar.
- NewBoardDialog.tsx — 新しいボード / ボード名 / ボードを作成 + description
- PoseInspector.tsx — angle buttons render `entry.jp`; meta line now `pose.line` + `pose.jcls` (Japanese) instead of `lineName`/`cls`; buttons, note, rig description paragraph
- PromptBlock.tsx — コピー/コピー済み， aria label `${title}をコピー`
- ZoomDialog.tsx — zoom hint, 全体表示 (100% kept)

Hooks (`src/components/library/use*.ts`):
- useBoardMenu.ts — toasts （追加/削除/ボード作成）
- useItemBrowser.ts — compare-limit toasts
- useLibraryProvider.ts — save-refused toast
- useLibrarySidebar.ts — section titles （ポーズ/衣装/色/コレクション/ボード）, link labels; group labels now use Japanese `group.key` instead of English `group.name` (hrefs/slugs unchanged); class links keep the English `cls` as URL value and active key but display `jcls`; colour labels via `words-ja.json` with `colourName()` fallback; empty-boards text; import toasts
- usePromptBlock.ts — copy toasts

Site (`src/components/site/`):
- MarketingFrame.tsx — nav （ポーズ/衣装/デモ/ライブラリを開く）, footer tagline, legal links, 最終更新 date format

Client hooks (`src/hooks/client/`):
- useRigViewer.ts — all toasts + action labels （マイ・ポーズを開く/スタジオを開く）; rig-viewer image labels now `angle.jp`; position counter `1 of 288` → `1 / 288` (language-neutral)

No strings found / nothing to translate: AppProviders.tsx, GithubMark.tsx, LibraryProvider.tsx, useBrowserQuery.ts, useDrive.ts, useMediaQuery.ts, useMyPoses.ts, useStudio.ts (no prompt bodies live in this scope, so rule 3 had nothing to exempt).

## Left in English (with reason)

- **Pose names** (`pose.name`, card titles via `itemTitle`, `alt={pose.name}`, rig viewer `title`): the catalogue data has **no Japanese pose-name field** (checked `data/catalogue.json` and `src/lib/catalogue/types.ts` — only `jcls`/`line` are Japanese). Nothing to prefer; would need data-side translation.
- **Costume card titles** in ItemCard come from `itemTitle()` in `src/lib/catalogue/types.ts` (out of scope), which joins English `words`. The inspector badges (in scope) do show Japanese labels.
- **`cls` URL parameter values** stay English: `filterPoses` in `src/lib` matches `pose.cls === filter.cls`. Only the sidebar label is Japanese (`jcls`).
- **Search placeholder examples** reduced to ID examples only (`P-EV-015` / `C-WI-0004`): search matches English name/words in the data layer, so English example keywords would mislead less if kept — chose ID-only to be safe.
- **`useLibrary must be used inside LibraryProvider`** (useLibrary.ts): developer-facing thrown error, never shown in UI.
- Brand **"AI Library"**, file formats (`.glb`/`.bvh`/`.webp`), pose/costume IDs and codes: kept as-is per rules.
- Prompt bodies (`posePrompt`, `costumePrompt`, `DEFAULT_NEGATIVE_PROMPT`) are generated in `src/lib` (out of scope) and are passed through unchanged — only their block titles （説明文/ネガティブプロンプト) were translated.

## Ambiguities / risks

- Angle display uses the data `jp` values （正面/上から/下から/横/斜め） rather than glossary's 横から — these double as data keys, so consistency with the rest of the app wins.
- `words-ja.json` is imported directly by CostumeInspector.tsx and useLibrarySidebar.ts via relative path (`../../../data/words-ja.json`, cast to `Record<string, string>`); `resolveJsonModule` is on, but no local `node_modules` was available to run `tsc` — worth a typecheck in the build pass.
- ItemBrowser `title`/`emptyText` props come from pages under `src/app` (another scope) — untouched here.
