# ローカライズ作業ログ D（ルートページ担当）

担当範囲: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/privacy/**`, `src/app/terms/**`, `src/app/opengraph-image.tsx`, `src/components/ui/**`

## 変更したファイル

| ファイル | 内容 |
|---|---|
| `src/app/layout.tsx` | メタデータ title/description、OG/Twitter の title・description・alt を日本語化。title 既定値は「AI Library — 創作のためのビジュアルリファレンス」。`<html lang="en">` → `lang="ja"` |
| `src/app/page.tsx` | ランディング全体（ヒーロー、CTA、統計、3デモ、末尾CTA、メタデータ、aria-label）を日本語化。約31文字列 |
| `src/app/privacy/page.tsx` | プライバシーページ全7セクション＋メタデータを忠実に翻訳。固有名詞（Puter, Google Drive, drive.file 等）と GitHub Issue へのリンクは維持 |
| `src/app/terms/page.tsx` | 利用規約全6セクション＋メタデータを忠実に翻訳。MIT License / CC0 等のライセンス名は原文のまま |
| `src/app/opengraph-image.tsx` | OG画像内の見出し・サブコピー・チップ3件と `alt` を日本語化（ブランド表記「AI Library」とロゴの「A」は維持） |
| `src/components/ui/dialog.tsx` | ユーザー可視文字列「Close」2件 → 「閉じる」（sr-only 1件＋ボタン 1件） |
| `src/components/ui/sheet.tsx` | 「Close」1件（sr-only）→ 「閉じる」 |

`src/components/ui/` の他のファイルにはユーザー可視の英語文字列は無かった（クラス名・識別子のみ）。

## 英語のまま残したもの（理由）

- `src/app/page.tsx` の字幕トラック `label="English"` / `srcLang="en"`（2箇所）: 字幕ファイル（`public/demos/*.vtt`、範囲外）自体が英語のため、言語ラベルとして英語表記が正確。日本語字幕を作る場合は別作業。
- ブランド名「AI Library」、プロバイダ名（Puter / Google / OpenAI / Cloudflare）、`drive.file` 権限名、ライセンス名（MIT License / CC0）: 固有名詞のため。
- `layout.tsx` の Google 検証コード、URL、OG画像パス等: 識別子のため無変更。

## 注意点・引き継ぎ

- **ヘッダー／フッターは未対応**: ナビとフッターの文言は `src/components/site/MarketingFrame.tsx`（今回の担当範囲外）にあり、privacy/terms の見出し枠（LegalLayout）も同ファイル。ルートページ本体は日本語化済みだが、枠側は別担当の作業が必要。
- **OG画像の日本語フォント**: `opengraph-image.tsx` は `fontFamily: 'Arial, sans-serif'` 指定で、日本語グリフを含むフォントを読み込んでいない。Satori（next/og）は日本語フォント未読込だと文字が表示されない可能性があるため、ビルド後にOG画像を目視確認し、必要なら日本語フォント（例: Noto Sans JP の subset woff）を読み込む対応が要る。
- 検証: node_modules が無い環境のため typecheck/build は未実施。変更は文字列リテラルとJSXテキストの置換のみで、ロジック・識別子・URLには触れていない。grep で範囲内ファイルに残存する英語の文（ブランド名を除く）が無いことを確認済み。
