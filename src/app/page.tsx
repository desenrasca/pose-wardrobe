import { MarketingFrame } from '@/components/site/MarketingFrame';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: { absolute: 'Pose Wardrobe — ポーズと衣装のビジュアルリファレンス' },
    description: 'ポーズ288点、衣装1,407点のリファレンス、リグ付き3Dマネキン、画像制作スタジオを探索できます。'
};

const demos = [
    {
        id: 'photo-pose',
        title: '写真をポーズに変える',
        description: 'ブラウザで写真からポーズを読み取り、フィッティング済みのマネキンを回転させてエクスポートできます。',
        src: '/demos/pose-from-image.mp4',
        captions: '/demos/pose-from-image.vtt',
        poster: '/demos/posters/rig-viewer.jpg'
    },
    {
        id: 'mannequin',
        title: 'マネキンの表示を見比べる',
        description: '元画像と、線画・クレイモデル・深度マップ・リグ操作を見比べられます。',
        src: '/demos/pose-from-image-mannequin.mp4',
        captions: '/demos/pose-from-image-mannequin.vtt',
        poster: '/demos/posters/rig-viewer.jpg'
    },
    {
        id: 'studio',
        title: 'スタジオで画像を作る',
        description: 'モデル・ポーズ・衣装・シーンを組み合わせて、画像生成のガイドにできます。',
        src: '/demos/studio.mp4',
        captions: '/demos/studio.vtt',
        poster: '/demos/posters/studio.jpg'
    }
];

export default function HomePage() {
    return (
        <MarketingFrame>
            <main>
                <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
                    <div>
                        <p className="mb-5 text-sm font-semibold tracking-[0.16em] text-[#a45b42] uppercase">ビジュアルリファレンス・スタジオ</p>
                        <h1 className="max-w-3xl text-5xl leading-[1.02] font-semibold tracking-[-0.055em] sm:text-7xl">
                            ポーズを見つける。<br />装いを組み立てる。
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-8 text-[#625d56]">
                            実用的なポーズと衣装のライブラリに、リグ付き3Dマネキンと、新しい画像を形作るためのスタジオを組み合わせました。
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href="/poses" className="rounded-full bg-[#171717] px-6 py-3 text-sm font-semibold text-white hover:bg-[#35312e]">
                                ポーズ288点を見る
                            </Link>
                            <Link href="/costumes" className="rounded-full border border-[#cfc6bb] px-6 py-3 text-sm font-semibold hover:bg-white/70">
                                衣装1,407点を見る
                            </Link>
                        </div>
                        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#625d56]">
                            <span><strong className="text-[#171717]">5つの角度</strong> を全ポーズに</span>
                            <span><strong className="text-[#171717]">17本のボーン</strong> を持つ、書き出し可能なリグ</span>
                            <span><strong className="text-[#171717]">ブラウザ内</strong> でポーズ読み取り</span>
                        </div>
                    </div>
                    <div className="relative rounded-[2rem] bg-[#211f1d] p-3 shadow-[0_28px_80px_rgba(42,35,27,0.16)] sm:p-4">
                        <video
                            className="aspect-[1.52] w-full rounded-[1.5rem] bg-black object-cover"
                            autoPlay
                            controls
                            loop
                            muted
                            playsInline
                            preload="none"
                            poster="/demos/posters/studio.jpg"
                            aria-label="Pose Wardrobe スタジオのプレビュー"
                        >
                            <source src="/demos/studio.mp4" type="video/mp4" />
                            <track kind="captions" src="/demos/studio.vtt" srcLang="en" label="English" default />
                        </video>
                        <p className="px-3 pt-3 pb-1 text-sm text-[#d3cdc5]">リファレンスから新しい1枚へ。使う素材はすべて一目で確認できます。</p>
                    </div>
                </section>

                <section className="border-y border-[#e1dbd2] bg-[#efebe4]">
                    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3 sm:px-8">
                        <article>
                            <p className="text-3xl font-semibold tracking-tight">288</p>
                            <h2 className="mt-1 font-medium">ポーズリファレンス</h2>
                            <p className="mt-2 text-sm leading-6 text-[#625d56]">5つの角度から描いた線画、文章による説明、調整可能な3Dリグ。</p>
                        </article>
                        <article>
                            <p className="text-3xl font-semibold tracking-tight">1,407</p>
                            <h2 className="mt-1 font-medium">衣装リファレンス</h2>
                            <p className="mt-2 text-sm leading-6 text-[#625d56]">カテゴリ、色、アイテム、素材、アクセサリーで検索できます。</p>
                        </article>
                        <article>
                            <p className="text-3xl font-semibold tracking-tight">1つのスタジオ</p>
                            <h2 className="mt-1 font-medium">リファレンスを画像に</h2>
                            <p className="mt-2 text-sm leading-6 text-[#625d56]">モデル写真、ポーズ、衣装、シーンを、選んだ画像サービスと組み合わせられます。</p>
                        </article>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
                    <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.16em] text-[#a45b42] uppercase">使い方</p>
                            <h2 id="demos" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">3つの始め方</h2>
                        </div>
                        <Link href="/studio" className="text-sm font-semibold underline decoration-[#c5a391] underline-offset-4 hover:text-[#a45b42]">
                            スタジオを開く →
                        </Link>
                    </div>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {demos.map((demo) => (
                            <article key={demo.id} className="overflow-hidden rounded-2xl border border-[#e1dbd2] bg-white/65">
                                <video
                                    className="aspect-video w-full bg-[#191817] object-cover"
                                    autoPlay
                                    controls
                                    loop
                                    muted
                                    playsInline
                                    preload="none"
                                    poster={demo.poster}
                                    aria-label={demo.title}
                                >
                                    <source src={demo.src} type="video/mp4" />
                                    <track
                                        kind="captions"
                                        src={demo.captions}
                                        srcLang="en"
                                        label="English"
                                        default
                                    />
                                </video>
                                <div className="p-5">
                                    <h3 className="font-semibold">{demo.title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-[#625d56]">{demo.description}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="bg-[#252320] text-[#f7f4ee]">
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.16em] text-[#f2a17f] uppercase">リファレンスから始めよう</p>
                            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">ポーズと衣装、そして自分らしく仕上げる余地を。</h2>
                        </div>
                        <Link href="/poses" className="shrink-0 rounded-full bg-[#f28a62] px-6 py-3 text-sm font-semibold text-[#171717] hover:bg-[#ffa07a]">
                            ライブラリを見る
                        </Link>
                    </div>
                </section>
            </main>
        </MarketingFrame>
    );
}
