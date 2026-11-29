'use client';

import { useDriveSettings } from '@/app/(library)/studio/components/useDriveSettings';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export function DriveSettings() {
    const { available, connected, automatic, busy, toggleAutomatic, toggleConnection } = useDriveSettings();

    return (
        <section className="grid gap-2 rounded-lg border p-3">
            <div className="flex items-center gap-2">
                <h3 className="flex-1 text-sm font-medium">Google Drive</h3>
                {available ? (
                    <Button variant="outline" size="xs" disabled={busy} onClick={() => void toggleConnection()}>
                        {connected ? '切断' : '接続'}
                    </Button>
                ) : null}
            </div>
            {available ? (
                <>
                    <label className="flex items-center justify-between gap-2 text-sm">
                        新しい画像を Drive に自動保存
                        <Switch
                            checked={automatic}
                            onCheckedChange={toggleAutomatic}
                            aria-label="新しい画像を Google Drive に自動保存"
                        />
                    </label>
                    <p className="text-xs text-muted-foreground">
                        {connected ? 'この訪問中は接続済みです。' : '未接続です。'} 画像は Pose Wardrobe フォルダに入ります。サイトが見られるのは、そこで作成したファイルだけです。
                    </p>
                </>
            ) : (
                <p className="text-xs text-muted-foreground">このサイトでは Google Drive への保存が設定されていません。</p>
            )}
        </section>
    );
}
