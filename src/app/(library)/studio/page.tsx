import { StudioScreen } from '@/app/(library)/studio/components/StudioScreen';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'スタジオ' };

export default function StudioPage() {
    return <StudioScreen />;
}
