'use client';

import { usePosesScreen } from '@/app/(library)/poses/components/usePosesScreen';
import { ItemBrowser } from '@/components/library/ItemBrowser';

export function PosesScreen() {
    const { title, poses } = usePosesScreen();

    return <ItemBrowser title={title} items={poses} showsPoses emptyText="条件に合うポーズがありません。検索をクリアするか、別のグループを選んでください。" />;
}
