"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link";
export default function AdminUsersPage() {
  const { data: session, status } = useSession(); const router = useRouter(); const [users, setUsers] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") router.push("/"); }, [status, session, router]);
  useEffect(() => { fetch("/api/admin/users").then(r => r.json()).then(d => setUsers(Array.isArray(d) ? d : [])).finally(() => setLoading(false)); }, []);
  if (status === "loading") return null;
  return (
    <div className="min-h-screen bg-background"><div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6"><h1 className="text-2xl font-bold">ユーザー管理</h1><Link href="/admin" className="btn-secondary text-sm">戻る</Link></div>
      {loading ? <div className="text-center py-8 text-text-muted">読み込み中...</div>
      : <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b border-border text-left text-text-muted"><th className="p-3">名前</th><th className="p-3">メール</th><th className="p-3">ロール</th><th className="p-3">出品</th><th className="p-3">購入</th></tr></thead>
        <tbody>{users.map(u => (
          <tr key={u.id} className="border-b border-border hover:bg-card/50">
            <td className="p-3 font-medium">{u.name || "未設定"}</td><td className="p-3 text-text-muted">{u.email}</td>
            <td className="p-3"><span className={`badge text-[10px] ${u.role === "ADMIN" ? "badge-danger" : "badge-primary"}`}>{u.role}</span></td>
            <td className="p-3">{u._count?.products || 0}</td><td className="p-3">{u._count?.orders || 0}</td>
          </tr>
        ))}</tbody></table></div>}
    </div></div>
  );
}
