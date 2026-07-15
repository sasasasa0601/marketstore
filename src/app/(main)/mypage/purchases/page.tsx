"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link"; import { formatPrice, formatRelativeTime } from "@/lib/utils";
const STATUS_LABELS: Record<string, { text: string; cls: string }> = { PENDING: { text: "保留中", cls: "badge-accent" }, PAID: { text: "支払済", cls: "badge-success" }, SHIPPED: { text: "発送済", cls: "badge-primary" }, DELIVERED: { text: "配達済", cls: "badge-success" }, CANCELLED: { text: "キャンセル", cls: "badge-danger" } };
export default function PurchasesPage() {
  const { data: session, status } = useSession(); const router = useRouter(); const [orders, setOrders] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  useEffect(() => { fetch("/api/orders").then(r => r.json()).then(d => setOrders(Array.isArray(d) ? d : [])).finally(() => setLoading(false)); }, []);
  if (status === "loading") return null;
  return (
    <div className="px-4 py-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-4">購入履歴</h1>
      {loading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="flex gap-3 p-3 rounded-xl bg-card"><div className="w-16 h-16 shimmer rounded-lg" /><div className="flex-1 space-y-2"><div className="h-3 shimmer rounded w-3/4" /><div className="h-4 shimmer rounded w-1/3" /></div></div>)}</div>
      : orders.length === 0 ? <div className="text-center py-16"><p className="text-text-muted">購入履歴はありません</p><Link href="/" className="btn-primary mt-4 inline-block">商品を探す</Link></div>
      : <div className="space-y-3">{orders.map((order: any) => (
          <Link key={order.id} href={`/products/${order.product?.id}`} className="flex gap-3 p-3 rounded-xl bg-card border border-border hover:border-primary/50 transition-all">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface flex-shrink-0">{order.product?.images?.[0]?.url ? <img src={order.product.images[0].url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted">📷</div>}</div>
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{order.product?.name}</p><p className="text-primary font-bold text-sm">{formatPrice(order.amount)}</p>
              <div className="flex items-center gap-2 mt-1"><span className={`badge text-[10px] ${STATUS_LABELS[order.status]?.cls || "badge-accent"}`}>{STATUS_LABELS[order.status]?.text || order.status}</span><span className="text-[10px] text-text-muted">{formatRelativeTime(order.createdAt)}</span></div>
            </div>
          </Link>
        ))}</div>}
    </div>
  );
}
