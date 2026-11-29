'use client';

import { useBoardScreen } from '@/app/(library)/boards/[board]/components/useBoardScreen';
import { ItemBrowser } from '@/components/library/ItemBrowser';

interface BoardScreenProps {
  board: string;
}

export function BoardScreen({ board }: BoardScreenProps) {
  const { items, showsPoses, exists } = useBoardScreen(board);

  return (
    <ItemBrowser
      title={board}
      items={items}
      showsPoses={showsPoses}
      emptyText={exists ? 'ポーズや衣装の「ボードに追加」からここに集められます。' : 'このブラウザには存在しないボードです。'}
    />
  );
}
