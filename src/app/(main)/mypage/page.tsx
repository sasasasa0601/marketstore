"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

const MENU_ITEMS = [
  { href: "/mypage/listings", label: "出品した商品", icon: "📦", desc: "出品中の商品を管理" },
  { href: "/mypage/purchases", label: "購入履歴", icon: "🛒", desc: "過去の購入を確認" },
  { href: "/mypage/favorites", label: "お気に入り", icon: "🔖", desc: "保存した商品" },
  { href: "/mypage/profile", label: "プロフィール編集", icon: "✏️", desc: "プロフィールを更新" },
];

export default function MyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  if (status === "loading" || !session) return null;

  return (
    <div className="px-4 py-4 max-w-lg mx-auto space-y-6">
      <div className="gradient-border rounded-2xl p-6 text-center">
        <div className="w-20 h-20 rounded-full mx-auto mb-3 overflow-hidden border-2 border-primary">
          {session.user?.image ? <img src={session.user.image} alt="" className="w-full h-full object-cover" /> : (
            <div className="w-full h-full gradient-primary flex items-center justify-center text-2xl font-bold text-white">{session.user?.name?.[0] || "U"}</div>
          )}
        </div>
        <h1 className="text-xl font-bold">{session.user?.name}</h1>
        <p className="text-sm text-text-muted mt-1">{session.user?.email}</p>
      </div>

      <div className="space-y-2">
        {MENU_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/50 transition-all group">
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1"><p className="font-medium group-hover:text-primary transition-colors">{item.label}</p><p className="text-xs text-text-muted">{item.desc}</p></div>
            <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </Link>
        ))}
      </div>

      {(session.user as any)?.role === "ADMIN" && (
        <Link href="/admin" className="flex items-center gap-4 p-4 bg-primary/10 rounded-xl border border-primary/30 hover:bg-primary/20 transition-all">
          <span className="text-2xl">🛡️</span>
          <div className="flex-1"><p className="font-medium text-primary">管理者ダッシュボード</p><p className="text-xs text-text-muted">ユーザー・商品・通報管理</p></div>
        </Link>
      )}

      <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full p-4 bg-card rounded-xl border border-border text-danger hover:bg-danger/10 transition-all text-center font-medium">ログアウト</button>
    </div>
  );
}
