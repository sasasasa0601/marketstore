"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link"; import { formatPrice } from "@/lib/utils";
export default function FavoritesPage() {
  const { status } = useSession(); const router = useRouter(); const [products, setProducts] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  useEffect(() => { fetch("/api/favorites/all").then(r => r.json()).then(d => setProducts(Array.isArray(d) ? d : [])).catch(() => setProducts([])).finally(() => setLoading(false)); }, []);
  if (status === "loading") return null;
  return (
    <div className="px-4 py-4"><h1 className="text-xl font-bold mb-4">お気に入り</h1>
      {loading ? <div className="grid grid-cols-2 gap-3">{[...Array(4)].map((_, i) => <div key={i} className="rounded-xl overflow-hidden bg-card"><div className="aspect-square shimmer" /><div className="p-2.5 space-y-2"><div className="h-3 shimmer rounded" /><div className="h-4 shimmer rounded w-2/3" /></div></div>)}</div>
      : products.length === 0 ? <div className="text-center py-16"><p className="text-text-muted">お気に入りはありません</p><Link href="/" className="btn-primary mt-4 inline-block">商品を探す</Link></div>
      : <div className="grid grid-cols-2 gap-3">{products.map((p: any) => (
          <Link key={p.id} href={`/products/${p.id}`} className="group"><div className="rounded-xl overflow-hidden bg-card border border-border hover:border-primary/50 transition-all">
            <div className="aspect-square relative overflow-hidden"><img src={p.images?.[0]?.url || "https://placehold.co/400x400/1E1E2E/A855F7?text=No+Image"} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /></div>
            <div className="p-2.5 space-y-1"><h3 className="text-sm font-medium line-clamp-2">{p.name}</h3><p className="text-primary font-bold">{formatPrice(p.price)}</p></div>
          </div></Link>))}</div>}
    </div>
  );
}
