"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";

const CATEGORIES = [
  { slug: "fashion", name: "ファッション", icon: "👕" },
  { slug: "electronics", name: "家電・ガジェット", icon: "📱" },
  { slug: "books", name: "本・漫画", icon: "📚" },
  { slug: "games", name: "ゲーム", icon: "🎮" },
  { slug: "beauty", name: "コスメ・美容", icon: "💄" },
  { slug: "sports", name: "スポーツ", icon: "⚽" },
  { slug: "interior", name: "インテリア", icon: "🏠" },
  { slug: "handmade", name: "ハンドメイド", icon: "🧵" },
  { slug: "hobby", name: "趣味・おもちゃ", icon: "🎨" },
  { slug: "food", name: "食品", icon: "🍜" },
  { slug: "car", name: "車・バイク", icon: "🚗" },
  { slug: "other", name: "その他", icon: "📦" },
];

export default function SearchPage() {
  const { data: session } = useSession();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [hasSearched, setHasSearched] = useState(false);
  const [trending, setTrending] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/trending?limit=8")
      .then((r) => r.json())
      .then((data) => setTrending(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const handleSearch = useCallback(async () => {
    if (!query.trim() && !selectedCategory) return;
    setLoading(true);
    setHasSearched(true);

    if (session?.user && query.trim()) {
      fetch("/api/history/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      }).catch(() => {});
    }

    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    params.set("sort", sort);

    try {
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedCategory, minPrice, maxPrice, sort, session?.user]);

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} placeholder="何をお探しですか？" className="w-full pl-12 pr-4 py-3 rounded-2xl" />
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">カテゴリー</h2>
        <div className="grid grid-cols-4 gap-2">
          {CATEGORIES.map((cat) => (
            <button key={cat.slug} onClick={() => setSelectedCategory(cat.slug === selectedCategory ? "" : cat.slug)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all ${selectedCategory === cat.slug ? "bg-primary/20 border border-primary/50" : "bg-card hover:bg-card-hover border border-transparent"}`}>
              <span className="text-xl">{cat.icon}</span>
              <span className="text-[10px] font-medium text-text-secondary">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 items-center">
        <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="最低価格" className="flex-1 text-sm py-2" />
        <span className="text-text-muted">~</span>
        <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="最高価格" className="flex-1 text-sm py-2" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="text-sm py-2 px-3">
          <option value="newest">新着順</option>
          <option value="price_asc">価格が安い</option>
          <option value="price_desc">価格が高い</option>
          <option value="popular">人気順</option>
        </select>
      </div>

      <button onClick={handleSearch} className="btn-primary w-full py-3">検索する</button>

      {/* Results or Trending */}
      {hasSearched ? (
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">検索結果 ({products.length}件)</h2>
          {loading ? (
            <div className="grid grid-cols-2 gap-3">{[...Array(4)].map((_, i) => (<div key={i} className="rounded-xl overflow-hidden"><div className="aspect-square shimmer" /><div className="p-2 space-y-2"><div className="h-3 shimmer rounded" /><div className="h-4 shimmer rounded w-2/3" /></div></div>))}</div>
          ) : products.length === 0 ? (
            <div className="text-center py-12"><p className="text-text-muted">商品が見つかりませんでした</p></div>
          ) : (
            <div className="grid grid-cols-2 gap-3">{products.map((p: any) => <ProductGridCard key={p.id} product={p} />)}</div>
          )}
        </div>
      ) : trending.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2"><span className="text-lg">🔥</span> トレンド</h2>
          <div className="grid grid-cols-2 gap-3">{trending.map((p: any) => <ProductGridCard key={p.id} product={p} />)}</div>
        </div>
      )}
    </div>
  );
}

function ProductGridCard({ product }: { product: any }) {
  const imageUrl = product.images?.[0]?.url || "https://placehold.co/400x400/1E1E2E/A855F7?text=No+Image";
  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="rounded-xl overflow-hidden bg-card border border-border hover:border-primary/50 transition-all">
        <div className="aspect-square relative overflow-hidden">
          <img src={imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          {product.status === "SOLD" && (<div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="text-white font-bold text-lg">SOLD</span></div>)}
        </div>
        <div className="p-2.5 space-y-1">
          <h3 className="text-sm font-medium line-clamp-2">{product.name}</h3>
          <p className="text-primary font-bold">{formatPrice(product.price)}</p>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>♥ {product._count?.likes || 0}</span>
            <span>💬 {product._count?.comments || 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
