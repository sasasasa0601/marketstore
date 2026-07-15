"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link"; import { formatRelativeTime } from "@/lib/utils";
const STATUS_MAP: Record<string, { text: string; cls: string }> = { PENDING: { text: "未対応", cls: "badge-danger" }, REVIEWED: { text: "確認済", cls: "badge-accent" }, RESOLVED: { text: "解決済", cls: "badge-success" }, DISMISSED: { text: "却下", cls: "badge-primary" } };
export default function AdminReportsPage() {
  const { data: session, status } = useSession(); const router = useRouter(); const [reports, setReports] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") router.push("/"); }, [status, session, router]);
  useEffect(() => { fetch("/api/admin/reports").then(r => r.json()).then(d => setReports(Array.isArray(d) ? d : [])).finally(() => setLoading(false)); }, []);
  const updateStatus = async (reportId: string, newStatus: string) => {
    await fetch("/api/admin/reports", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reportId, status: newStatus }) });
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
  };
  if (status === "loading") return null;
  return (
    <div className="min-h-screen bg-background"><div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6"><h1 className="text-2xl font-bold">通報管理</h1><Link href="/admin" className="btn-secondary text-sm">戻る</Link></div>
      {loading ? <div className="text-center py-8 text-text-muted">読み込み中...</div>
      : reports.length === 0 ? <div className="text-center py-16 text-text-muted">通報はありません</div>
      : <div className="space-y-3">{reports.map(r => (
        <div key={r.id} className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-start justify-between mb-2">
            <div><p className="font-medium">商品: {r.product?.name || "不明"}</p><p className="text-xs text-text-muted">通報者: {r.reporter?.name} • {formatRelativeTime(r.createdAt)}</p></div>
            <span className={`badge text-[10px] ${STATUS_MAP[r.status]?.cls || "badge-accent"}`}>{STATUS_MAP[r.status]?.text || r.status}</span>
          </div>
          <p className="text-sm text-text-secondary mb-3">{r.reason}</p>
          <div className="flex gap-2">
            <button onClick={() => updateStatus(r.id, "RESOLVED")} className="text-xs px-3 py-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-colors">解決</button>
            <button onClick={() => updateStatus(r.id, "DISMISSED")} className="text-xs px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-border transition-colors">却下</button>
          </div>
        </div>
      ))}</div>}
    </div></div>
  );
}
