# Localization notes — A (catalogue + API layer)

Scope: `src/lib/catalogue/**`, `src/app/api/**` only. 2026-11-28.

## Files changed

- `src/lib/catalogue/wordsJa.ts` (new) — loads `data/words-ja.json`, exports `WORDS_JA` and `wordJa(word)` display-label helper. English word remains the internal key/filter value everywhere; this only produces labels. Special case: synthetic piece word `knit top` → `ニットトップ` (not a dictionary entry).
- `src/lib/catalogue/types.ts` — `Pose` gains optional `nameJa` / `clsJa`; new `poseName()` / `poseClass()` helpers (Japanese preferred, English fallback); `itemTitle()` now returns Japanese (pose: `nameJa`; costume: keywords mapped through `wordJa`).
- `src/lib/catalogue/describePose.ts` — all prompt/description templates translated: CAMERA lines (5), DUO_ARRANGEMENT (13 + fallback), hand/arm notes, leg notes, stance notes, `posePrompt` assembly (people/framing/`ポーズ:`/`配置:`/`女性が主役。`/`左右は本人の左右。`). Pose line/class in the prompt now use the Japanese `line` key and `clsJa`.
- `src/lib/catalogue/describeCostume.ts` — part labels （衣装/レッグウェア/靴/小物）, LOOK phrases, list joining (`、`), and `costumePrompt` assembly translated; garment pieces rendered as Japanese compounds via `wordJa` (e.g. アイボリーフリルニットスカート). Default look now built from the Japanese `cat` key instead of English `catName`.
- `src/lib/catalogue/filterItems.ts` — search haystack extended with Japanese fields (`nameJa`, `clsJa`, `line`, costume `cat`, Japanese keyword labels) so Japanese queries match. Filter values/logic unchanged.
- `src/lib/catalogue/facets.ts` — `colourName()` now returns the Japanese label; added `FACET_GROUP_LABELS` + `facetGroupLabel()` and `wordLabel()`. `FACET_GROUPS` keys and all word values stay English (they are UI state / filter values).
- `src/app/api/poses/route.ts` — response `name` = `nameJa ?? name`, `group` = Japanese `line` key (was `lineName`), `class` = `clsJa ?? cls`. `?group=` now also accepts the Japanese line key in addition to the English group name.
- `src/app/api/costumes/route.ts` — response `category` = Japanese `cat` key (was `catName`); added `wordsJa` array alongside the unchanged English `words`. `?category=` now also accepts the Japanese category key.
- `src/app/api/fits/[code]/route.ts` — 404 error `Unknown pose` → `不明なポーズです`.
- `src/app/api/generate/route.ts` — all 18 user-facing error messages translated (validation refusals, provider-unreachable, cancelled, generation failure, reference-image read failure).

Approx. 90 user-visible strings translated (templates + labels + API errors), plus 86 costume keywords surfaced via the dictionary.

## Deliberately left in English

- `src/lib/catalogue/negativePrompt.ts` (`DEFAULT_NEGATIVE_PROMPT`) — it is a model-facing prompt payload sent to image generators, not UI copy; translating it would change generation behaviour. The dialog around it (outside scope) can label it in Japanese.
- `src/lib/catalogue/angles.ts` `angleName()` / slugs — English angle names are URL slugs, JSON keys in the poses API image map, and lookup keys for the CAMERA table; the data already carries Japanese `jp` labels which the UI displays.
- `FACET_GROUPS` keys (`Garment` etc.) and all keyword values — used as UI state keys and filter values; Japanese labels are provided via `FACET_GROUP_LABELS` / `facetGroupLabel()` / `wordLabel()` for the UI layer to consume.
- `CatalogueGroup.name` (e.g. `Glamour`, `Spring`) in catalogue data — still used for `?group=` / `?category=` matching and slugs (`groupSlug.ts`); the Japanese key (`line` / `cat`) is now what display/API responses use.
- Internal classification sets in `describeCostume.ts` (`PARTS`, `COLOURS`, `FABRICS`) and the `LOOK` lookup keys — keyed by the English data values, never displayed.
- `src/app/api/generate/route.ts`: kept the original "up to six poses" wording in translation although the code allows 12 pose paths — pre-existing upstream inconsistency, not changed (no logic edits).

## Ambiguities / follow-ups for other layers

- UI components outside this scope still reference English group names in places (e.g. `useCostumesScreen` builds a title from `group.name`); they can switch to the Japanese `key` or the new label helpers.
- `colourName()` output changed from capitalised English to Japanese — its two call sites (`useLibrarySidebar` label, `useCostumesScreen` title) are display-only, verified by grep.

## Verification

- `node_modules` is not installed in this checkout, so `npx tsc --noEmit` was skipped per instructions. The JSON import in `wordsJa.ts` relies on `resolveJsonModule: true` (confirmed in `tsconfig.json`).
