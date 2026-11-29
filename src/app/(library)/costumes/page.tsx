import { CostumesScreen } from '@/app/(library)/costumes/components/CostumesScreen';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '衣装' };

export default function CostumesPage() {
    return <CostumesScreen />;
}
