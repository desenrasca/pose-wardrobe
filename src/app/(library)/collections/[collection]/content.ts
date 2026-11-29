export type CollectionKind = 'favourites' | 'recent' | 'rigged';

export const COLLECTIONS: Record<CollectionKind, { title: string; empty: string }> = {
    favourites: { title: 'お気に入り', empty: 'ポーズや衣装にスターを付けるとここに保存されます。' },
    recent: { title: '最近見たもの', empty: '開いたポーズや衣装がここに表示されます。' },
    rigged: { title: '保存済みリグ', empty: '3Dリグビューアからポーズを保存すると、編集内容がここに残ります。' }
};
