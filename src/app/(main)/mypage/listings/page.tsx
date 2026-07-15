"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link"; import { formatPrice, PRODUCT_STATUSES } from "@/lib/utils";
export default function ListingsPage() {
  const { data: session, status } = useSession(); const router = useRouter(); const [products, setProducts] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  useEffect(() => { if (session?.user?.id) { fetch(`/api/products?sellerId=${session.user.id}`).then(r => r.json()).then(d => setProducts(d.products || [])).finally(() => setLoading(false)); } }, [session?.user?.id]);
  const handleDelete = async (id: string) => { if (!confirm("この商品を削除しますか？")) return; await fetch(`/api/products/${id}`, { method: "DELETE" }); setProducts(prev => prev.filter(p => p.id !== id)); };
  if (status === "loading") return null;
  return (
    <div className="px-4 py-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4"><h1 className="text-xl font-bold">出品した商品</h1><Link href="/products/new" className="btn-primary text-sm py-2 px-4">新規出品</Link></div>
      {loading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="flex gap-3 p-3 rounded-xl bg-card"><div className="w-16 h-16 shimmer rounded-lg" /><div className="flex-1 space-y-2"><div className="h-3 shimmer rounded w-3/4" /><div className="h-4 shimmer rounded w-1/3" /></div></div>)}</div>
      : products.length === 0 ? <div className="text-center py-16"><p className="text-text-muted">出品した商品はありません</p><Link href="/products/new" className="btn-primary mt-4 inline-block">出品する</Link></div>
      : <div className="space-y-3">{products.map((p: any) => (
          <div key={p.id} className="flex gap-3 p-3 rounded-xl bg-card border border-border">
            <Link href={`/products/${p.id}`} className="w-16 h-16 rounded-lg overflow-hidden bg-surface flex-shrink-0">{p.images?.[0]?.url ? <img src={p.images[0].url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted">📷</div>}</Link>
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{p.name}</p><p className="text-primary font-bold text-sm">{formatPrice(p.price)}</p>
              <span className={`badge text-[10px] mt-1 ${p.status === "SOLD" ? "badge-success" : p.status === "ACTIVE" ? "badge-primary" : "badge-accent"}`}>{PRODUCT_STATUSES[p.status] || p.status}</span>
            </div>
            <button onClick={() => handleDelete(p.id)} className="self-center p-2 text-text-muted hover:text-danger transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
          </div>))}</div>}
    </div>
  );
}
