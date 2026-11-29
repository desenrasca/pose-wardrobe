import { PoseFromImageScreen } from '@/app/(library)/pose-from-image/components/PoseFromImageScreen';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '画像からポーズ作成' };

export default function PoseFromImagePage() {
    return <PoseFromImageScreen />;
}
