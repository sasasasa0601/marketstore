"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link";

export default function AdminDashboard() {
  const { data: session, status } = useSession(); const router = useRouter();
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, reports: 0 });

  useEffect(() => { if (status === "unauthenticated") router.push("/login"); if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") router.push("/"); }, [status, session, router]);
  useEffect(() => { fetch("/api/admin/stats").then(r => r.json()).then(setStats).catch(() => {}); }, []);

  if (status === "loading") return null;
  const cards = [
    { label: "ユーザー数", value: stats.users, icon: "👥", href: "/admin/users", color: "from-purple-500 to-indigo-600" },
    { label: "出品数", value: stats.products, icon: "📦", href: "/admin/products", color: "from-cyan-500 to-blue-600" },
    { label: "注文数", value: stats.orders, icon: "🛒", href: "#", color: "from-emerald-500 to-green-600" },
    { label: "通報件数", value: stats.reports, icon: "🚨", href: "/admin/reports", color: "from-red-500 to-rose-600" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold gradient-text">管理者ダッシュボード</h1>
          <Link href="/" className="btn-secondary text-sm">サイトに戻る</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {cards.map(c => (
            <Link key={c.label} href={c.href} className="bg-card rounded-xl p-4 border border-border hover:border-primary/50 transition-all">
              <div className="text-2xl mb-2">{c.icon}</div>
              <p className="text-2xl font-bold">{c.value}</p>
              <p className="text-xs text-text-muted">{c.label}</p>
            </Link>
          ))}
        </div>
        <div className="space-y-3">
          {[{ href: "/admin/users", label: "ユーザー管理", desc: "ユーザーの一覧・編集・削除", icon: "👥" },
            { href: "/admin/products", label: "商品管理", desc: "商品の一覧・削除", icon: "📦" },
            { href: "/admin/reports", label: "通報管理", desc: "通報の確認・対応", icon: "🚨" }].map(item => (
            <Link key={item.href} href={item.href} className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/50 transition-all">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1"><p className="font-medium">{item.label}</p><p className="text-xs text-text-muted">{item.desc}</p></div>
              <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
