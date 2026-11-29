import { LegalLayout, LegalSection } from '@/components/site/MarketingFrame';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'プライバシー',
    description: 'Pose Wardrobe が、ブラウザに保存された作業内容、アップロードされたリファレンス、画像プロバイダ、Google Drive をどう取り扱うか。'
};

export default function PrivacyPage() {
    return (
        <LegalLayout
            title="プライバシー"
            intro="Pose Wardrobe は、ライブラリとスタジオの作業内容をあなたのブラウザ内に保持するよう設計されています。一部の機能では、あなたが何かをするよう指示したときに、選択した素材をサードパーティのサービスへ送信します。"
        >
            <LegalSection title="ブラウザ内に留まるもの">
                <p>
                    お気に入り、ボード、最近見たアイテム、保存したリグ編集、スタジオ設定、APIキーは、あなたのブラウザに保存されます。
                    保存したポーズや、添付写真と生成画像を含むスタジオの会話も、あなたのデバイス上のブラウザストレージに保持されます。
                </p>
                <p>
                    「画像からポーズ」は、選択した画像をあなたのブラウザ内で解析します。この機能が画像を Pose Wardrobe のサーバーへアップロードすることは
                    ありません。
                </p>
            </LegalSection>
            <LegalSection title="画像生成を使うとき">
                <p>
                    スタジオのリクエストを送信すると、プロンプトと、選択したモデル写真、環境写真、ポーズリファレンス、
                    衣装リファレンスが、あなたが選んだ画像サービスへ送信されます。Puter へのリクエストはブラウザから直接行われます。その他の設定済み
                    サービスは、アプリの生成エンドポイント経由で呼び出されます。自分のキーを使う場合、そのキーはリクエストとともに送信され、
                    画像を作るために選択したプロバイダへ転送されます。
                </p>
                <p>
                    選択したプロバイダは、そのプロバイダ自身のプライバシーポリシーと規約のもとで情報を処理・保持することがあります。個人情報や
                    機微な素材を送る前に、それらのポリシーを確認してください。そのプロバイダに受け取ってほしくない情報は含めないでください。
                </p>
            </LegalSection>
            <LegalSection title="APIキーと設定">
                <p>
                    入力したサービス設定とキーは、スタジオが再び使えるようブラウザストレージに保存されます。キーが送信されるのは、そのサービスへの
                    リクエストを送信するときだけです。保存したキーは「画像設定」で削除するか、このサイトのブラウザ
                    ストレージを消去することで削除できます。
                </p>
            </LegalSection>
            <LegalSection title="Google Drive">
                <p>
                    Drive への保存が有効で Google アカウントを接続している場合、アプリは Google の{' '}
                    <code className="rounded bg-[#eae4db] px-1.5 py-0.5 text-sm">drive.file</code> 権限を使って、Pose Wardrobe 用のファイルを
                    作成・管理します。画像があなたの Drive へアップロードされるのは、保存を選んだとき、または自動保存を有効にしたときだけです。
                    Google はアカウントアクセスとアップロードされたファイルを、Google 自身のプライバシー規約のもとで取り扱います。
                </p>
            </LegalSection>
            <LegalSection title="保存と削除">
                <p>
                    ブラウザに保存された情報は、アプリ内で削除するか、ブラウザでサイトのデータを消去するまで、あなたのデバイスに残ります。
                    サイトデータを消去すると、ローカルの設定と保存した作業内容も削除されます。Google Drive に保存済みのファイルは、Drive から
                    削除する必要があります。
                </p>
            </LegalSection>
            <LegalSection title="ホスティングと外部サービス">
                <p>
                    アプリのホスティングプロバイダは、サイトの配信と保護のために、通常の技術的なリクエスト情報を処理することがあります。また、
                    関連機能を選んだとき、アプリは画像プロバイダ、Google サインインと Drive、Puter などの外部サービスを読み込みます。
                    それらの情報の取り扱いは、各サービスのポリシーに従います。
                </p>
            </LegalSection>
            <LegalSection title="お問い合わせ">
                <p>
                    質問やプライバシーに関するリクエストは、{' '}
                    <a className="underline underline-offset-4" href="https://github.com/opensegra/ai-library/issues">
                        Pose Wardrobe プロジェクトの Issue トラッカー
                    </a>
                    で受け付けています。公開 Issue には、非公開情報や機微な情報を投稿しないでください。
                </p>
            </LegalSection>
        </LegalLayout>
    );
}
