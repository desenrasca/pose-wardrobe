import { generateImage, ProviderError, type ReferenceImage } from '@/lib/studio/generateImage';
import { safeBaseUrl } from '@/lib/studio/safeBaseUrl';
import { SERVER_PROTOCOLS, SERVICE_PRESETS } from '@/lib/studio/servicePresets';
import type { AspectRatio, ServerProtocol } from '@/lib/studio/types';

export const maxDuration = 60;

const RATIOS = new Set<AspectRatio>(['3:4', '1:1', '4:3', '9:16', '16:9']);
const DATA_URL = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

interface GenerateBody {
    protocol?: string;
    apiKey?: string;
    baseURL?: string;
    model?: string;
    prompt?: string;
    userPrompt?: string;
    negativePrompt?: string;
    accountId?: string;
    modelPhotos?: string[];
    scenePhoto?: string | null;
    costumeImage?: string | null;
    poseImages?: string[];
    aspectRatio?: string;
}

function refuse(message: string, status = 400) {
    return Response.json({ error: message }, { status });
}

async function mediaReference(path: string, request: Request): Promise<ReferenceImage> {
    const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.replace(/\/$/, '');
    const url = base && path.startsWith(base) ? path : new URL(path.replace(/^https?:\/\/[^/]+/, ''), request.url).toString();

    const response = await fetch(url);
    if (!response.ok) throw new ProviderError(`参照画像を読み込めませんでした（${response.status}）。`);

    return {
        mediaType: response.headers.get('content-type')?.split(';')[0] ?? 'image/webp',
        base64: Buffer.from(await response.arrayBuffer()).toString('base64')
    };
}

function isRender(path: unknown): path is string {
    const match = typeof path === 'string' ? DATA_URL.exec(path) : null;

    return !!match && (match[2].length * 3) / 4 <= MAX_PHOTO_BYTES;
}

function renderReference(path: string): ReferenceImage {
    const [, mediaType, base64] = DATA_URL.exec(path) ?? [];

    return { mediaType, base64 };
}

function isMediaPath(path: unknown): path is string {
    const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.replace(/\/$/, '') ?? '';

    return (
        typeof path === 'string' && (path.startsWith('/media/') || (!!base && path.startsWith(`${base}/media/`))) && !path.includes('..')
    );
}

export function GET() {
    const protocol = process.env.IMAGE_PROTOCOL || 'gemini';
    const preset = SERVICE_PRESETS.find((entry) => entry.protocol === protocol);

    if (!process.env.IMAGE_API_KEY || !preset) return Response.json({ server: null });

    return Response.json({ server: { preset: preset.id, model: process.env.IMAGE_MODEL || preset.model } });
}

export async function POST(request: Request) {
    let body: GenerateBody;

    try {
        body = (await request.json()) as GenerateBody;
    } catch {
        return refuse('リクエストが JSON ではありません。');
    }

    const usesServerKey = !body.apiKey?.trim();
    const protocol = (usesServerKey ? process.env.IMAGE_PROTOCOL || 'gemini' : body.protocol) as ServerProtocol;
    const preset = SERVICE_PRESETS.find((entry) => entry.protocol === protocol);
    const apiKey = usesServerKey ? process.env.IMAGE_API_KEY || '' : body.apiKey!.trim();
    const accountId = ((usesServerKey ? process.env.IMAGE_ACCOUNT_ID : body.accountId) ?? '').trim();

    const baseURL = safeBaseUrl(
        (usesServerKey ? process.env.IMAGE_BASE_URL : body.baseURL) || preset?.baseURL || '',
        process.env.NODE_ENV === 'development'
    );

    const model = ((usesServerKey ? process.env.IMAGE_MODEL : body.model) || preset?.model || '').trim();
    const aspectRatio = (body.aspectRatio ?? '3:4') as AspectRatio;
    const photos = body.modelPhotos ?? [];
    const poses = body.poseImages ?? [];

    if (!apiKey) return refuse('先に画像設定で API キーを追加してください。');
    if (!SERVER_PROTOCOLS.has(protocol)) return refuse('その画像サービスは対応していません。');
    if (!baseURL)
        return refuse(baseURL === null ? 'ベース URL は公開された http または https のアドレスにしてください。' : '画像サービスのベース URL を追加してください。');
    if (!model) return refuse('画像サービスのモデル名を追加してください。');
    if (protocol === 'cloudflare' && !/^[a-f0-9]{32}$/i.test(accountId))
        return refuse('Cloudflare のアカウント ID（32文字）を追加してください。Cloudflare ダッシュボードの Workers AI ページで確認できます。');
    if (protocol === 'cloudflare' && !/^@(cf|hf)\/[\w.-]+(\/[\w.-]+)*$/.test(model))
        return refuse('Cloudflare のモデル名は @cf/black-forest-labs/flux-2-klein-4b のような形式です。');
    if (!RATIOS.has(aspectRatio)) return refuse('そのアスペクト比は対応していません。');
    if (!body.userPrompt?.trim() || !body.prompt?.trim() || body.prompt.length > 12000)
        return refuse('作りたい画像の説明を入力してください。');
    if (photos.length > 3 || poses.length > 12) return refuse('モデル写真は3枚まで、ポーズは6つまでです。');
    if (
        !poses.every((path) => isMediaPath(path) || isRender(path)) ||
        (body.costumeImage != null && !isMediaPath(body.costumeImage) && !isRender(body.costumeImage))
    )
        return refuse('ポーズと衣装はこのライブラリのものを使ってください。');

    const photoImages: ReferenceImage[] = [];

    for (const photo of photos) {
        const match = DATA_URL.exec(photo);

        if (!match || (match[2].length * 3) / 4 > MAX_PHOTO_BYTES)
            return refuse('モデル写真は 3 MB 未満の PNG、JPEG、WebP 画像にしてください。');
        photoImages.push({ mediaType: match[1], base64: match[2] });
    }

    const scene = body.scenePhoto ? DATA_URL.exec(body.scenePhoto) : null;

    if (body.scenePhoto && (!scene || (scene[2].length * 3) / 4 > MAX_PHOTO_BYTES))
        return refuse('環境写真は 3 MB 未満の PNG、JPEG、WebP 画像にしてください。');
    if (!photos.length && !scene && !body.costumeImage && !poses.length)
        return refuse('参照画像を少なくとも1つ追加してください（モデル写真、環境、ポーズ、衣装）。');
    if (scene) photoImages.push({ mediaType: scene[1], base64: scene[2] });

    try {
        const references = [
            ...photoImages,
            ...(body.costumeImage
                ? [isRender(body.costumeImage) ? renderReference(body.costumeImage) : await mediaReference(body.costumeImage, request)]
                : []),
            ...(await Promise.all(poses.map((path) => (isRender(path) ? renderReference(path) : mediaReference(path, request)))))
        ];
        const image = await generateImage({
            protocol,
            apiKey,
            baseURL,
            model,
            accountId,
            prompt: body.prompt,
            negativePrompt: typeof body.negativePrompt === 'string' ? body.negativePrompt.trim().slice(0, 2000) || undefined : undefined,
            images: references,
            aspectRatio,
            signal: request.signal
        });

        return Response.json(image);
    } catch (error) {
        if (error instanceof ProviderError) return refuse(error.message, 502);
        if ((error as Error).name === 'AbortError') return refuse('リクエストはキャンセルされました。', 499);
        if (error instanceof TypeError)
            return refuse(
                `画像サービス（${new URL(baseURL).host}）に接続できませんでした。ベース URL と接続を確認して、もう一度お試しください。`,
                502
            );

        return refuse('画像を生成できませんでした。', 500);
    }
}
