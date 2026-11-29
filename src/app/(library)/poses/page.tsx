import { PosesScreen } from '@/app/(library)/poses/components/PosesScreen';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'ポーズ' };

export default function PosesPage() {
    return <PosesScreen />;
}
