'use client';

import { Loader2Icon, LogInIcon } from 'lucide-react';

import { usePuterAccount } from '@/app/(library)/studio/components/usePuterAccount';
import { Button } from '@/components/ui/button';

export function PuterAccount() {
    const { account, busy, signIn, signOut } = usePuterAccount();

    return (
        <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-2.5 text-xs text-muted-foreground">
            <p>キー不要です。自分の Puter アカウントでサインインし、生成した分の料金はそのアカウントに請求されます。</p>
            <div className="flex items-center gap-2">
                {account.status === 'loading' ? (
                    <span className="flex items-center gap-1.5">
                        <Loader2Icon className="size-3.5 animate-spin" />
                        Puter に接続中…
                    </span>
                ) : account.status === 'signed-in' ? (
                    <>
                        <span className="min-w-0 flex-1 truncate">
                            サインイン中：<span className="text-foreground">{account.username}</span>
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                            サインアウト
                        </Button>
                    </>
                ) : (
                    <>
                        <span className="min-w-0 flex-1">
                            {account.status === 'failed' ? account.message : 'まだサインインしていません。生成時にもサインインを求められます。'}
                        </span>
                        <Button variant="outline" size="sm" disabled={busy} onClick={() => void signIn()}>
                            {busy ? <Loader2Icon className="animate-spin" /> : <LogInIcon />}
                            Puter でサインイン
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
