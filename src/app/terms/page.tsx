import { LegalLayout, LegalSection } from '@/components/site/MarketingFrame';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: '利用規約',
    description: 'Pose Wardrobe、そのビジュアルリファレンス、ポーズツール、画像スタジオの利用規約。'
};

export default function TermsPage() {
    return (
        <LegalLayout
            title="利用規約"
            intro="この規約は、Pose Wardrobe を利用するうえでの基本ルールを定めたものです。アプリを利用することで、この規約に従うことに同意したものとします。"
        >
            <LegalSection title="Pose Wardrobe が提供するもの">
                <p>
                    Pose Wardrobe は、ポーズや衣装の作例を閲覧し、3Dマネキンをフィッティング・編集し、画像生成リクエストを準備するための
                    創作リファレンスアプリです。オープンソースプロジェクトとして提供されています。
                </p>
                <p>
                    リファレンス素材と生成結果は創作用のものです。不完全または不正確な場合があり、専門的、医学的、法的、商業的な
                    助言ではありません。
                </p>
            </LegalSection>
            <LegalSection title="あなたのアップロードとコンテンツ">
                <p>
                    あなたは、使用する写真、プロンプト、その他の素材について責任を負います。使用する権利と許可を持つコンテンツだけを
                    アップロードしてください。違法なコンテンツ、未成年者を含む性的なコンテンツ、同意のない性的画像、他者の権利を
                    侵害するコンテンツを作成・共有するためにアプリを使わないでください。
                </p>
                <p>
                    あなたが提供した素材に対する権利は、あなたに留保されます。画像生成プロバイダは、あなたのプロンプト、
                    リファレンス、結果に対して独自の規約を適用する場合があります。そのサービスを使う前に、プロバイダの規約を確認してください。
                </p>
            </LegalSection>
            <LegalSection title="画像サービスと費用">
                <p>
                    画像生成は、Puter、Google、OpenAI、Cloudflare、その他の設定済みサービスなど、あなたが選択したプロバイダが処理します。
                    各プロバイダは、可用性、出力、課金、規約を自ら管理します。プロバイダからの請求は、あなたとそのプロバイダとの間の
                    ものとなります。
                </p>
                <p>
                    Pose Wardrobe は、特定の画像が生成できること、出力が正確または一意であること、プロバイダが利用可能な状態であり続けることを
                    保証しません。
                </p>
            </LegalSection>
            <LegalSection title="素材に付随する権利の尊重">
                <p>
                    アプリケーションのソースコードは MIT License のもとで提供されます。ベースのマネキンボディには独自の CC0 の告知があります。
                    これらのライセンスは、ライブラリ内のすべてのポーズ線画、衣装画像、名前、その他のサードパーティ素材に対する権利を自動的に
                    付与するものではありません。再利用の前に、関連する帰属表示とライセンス情報を確認してください。
                </p>
            </LegalSection>
            <LegalSection title="可用性と変更">
                <p>
                    アプリは現状有姿で提供されます。機能は変更、中断、削除される場合があります。必要なものの控えを保持する責任はあなたにあります。
                    ブラウザデータが消去されたりデバイスを交換したりすると、ローカルに保存した作業内容が失われることがあります。
                </p>
                <p>アプリの変更に合わせて、この規約を更新することがあります。このページの末尾の日付が、最終改訂日を示します。</p>
            </LegalSection>
            <LegalSection title="お問い合わせ">
                <p>
                    この規約についての質問は、{' '}
                    <a className="underline underline-offset-4" href="https://github.com/opensegra/ai-library/issues">
                        Pose Wardrobe プロジェクトの Issue トラッカー
                    </a>
                    で受け付けています。
                </p>
            </LegalSection>
        </LegalLayout>
    );
}
