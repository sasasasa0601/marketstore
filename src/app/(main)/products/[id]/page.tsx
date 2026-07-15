"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { formatPrice, formatRelativeTime, CONDITIONS } from "@/lib/utils";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => { setProduct(data); setLiked(data.isLiked || false); setFavorited(data.isFavorited || false); })
      .finally(() => setLoading(false));
    fetch(`/api/products/${id}/comments`)
      .then((r) => r.json())
      .then((data) => setComments(Array.isArray(data) ? data : []));
  }, [id]);

  const handleLike = async () => {
    if (!session?.user) { router.push("/login"); return; }
    setLiked(!liked);
    await fetch(`/api/likes/${id}`, { method: "POST" });
  };

  const handleFavorite = async () => {
    if (!session?.user) { router.push("/login"); return; }
    setFavorited(!favorited);
    await fetch(`/api/favorites/${id}`, { method: "POST" });
  };

  const handlePurchase = async () => {
    if (!session?.user) { router.push("/login"); return; }
    setPurchasing(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: id }) });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "購入処理に失敗しました");
    } catch { alert("購入処理に失敗しました"); } finally { setPurchasing(false); }
  };

  const handleChat = async () => {
    if (!session?.user) { router.push("/login"); return; }
    const res = await fetch("/api/chat/rooms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: id }) });
    const room = await res.json();
    router.push(`/chat/${room.id}`);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !session?.user) return;
    try {
      const res = await fetch(`/api/products/${id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: newComment }) });
      const comment = await res.json();
      setComments((prev) => [comment, ...prev]);
      setNewComment("");
    } catch {}
  };

  if (loading) return <div className="flex items-center justify-center h-[calc(100vh-7.5rem)]"><div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!product) return <div className="flex flex-col items-center justify-center h-[calc(100vh-7.5rem)] gap-4"><p className="text-text-muted">商品が見つかりませんでした</p><Link href="/" className="btn-primary">ホームに戻る</Link></div>;

  const isOwner = session?.user?.id === product.sellerId;

  return (
    <div className="pb-24">
      {/* Image Slider */}
      <div className="relative aspect-square bg-surface">
        {product.images?.length > 0 ? (
          <>
            <img src={product.images[currentImage]?.url} alt={product.name} className="w-full h-full object-cover" />
            {product.images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {product.images.map((_: any, i: number) => (
                  <button key={i} onClick={() => setCurrentImage(i)} className={`w-2 h-2 rounded-full transition-all ${i === currentImage ? "bg-primary w-4" : "bg-white/50"}`} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-card"><span className="text-text-muted text-4xl">📷</span></div>
        )}
        {product.status === "SOLD" && <div className="absolute top-4 left-4 badge badge-danger text-sm">売却済み</div>}
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Title & Price */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold">{product.name}</h1>
            <p className="text-2xl font-bold text-primary mt-1 glow-text-purple">{formatPrice(product.price)}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleLike} className={`p-2 rounded-full transition-colors ${liked ? "bg-danger/20 text-danger" : "bg-card text-text-muted hover:text-danger"}`}>
              <svg className="w-6 h-6" fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
            <button onClick={handleFavorite} className={`p-2 rounded-full transition-colors ${favorited ? "bg-warning/20 text-warning" : "bg-card text-text-muted hover:text-warning"}`}>
              <svg className="w-6 h-6" fill={favorited ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            </button>
          </div>
        </div>

        {/* Tags */}
        {product.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {product.tags.map((t: any) => <span key={t.id} className="badge badge-accent text-xs">#{t.tag?.name || t.name}</span>)}
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card rounded-xl p-3"><span className="text-xs text-text-muted">商品の状態</span><p className="text-sm font-medium mt-0.5">{CONDITIONS[product.condition] || product.condition}</p></div>
          <div className="bg-card rounded-xl p-3"><span className="text-xs text-text-muted">カテゴリー</span><p className="text-sm font-medium mt-0.5">{product.category?.name || "-"}</p></div>
          <div className="bg-card rounded-xl p-3"><span className="text-xs text-text-muted">閲覧数</span><p className="text-sm font-medium mt-0.5">{product.viewCount}</p></div>
          <div className="bg-card rounded-xl p-3"><span className="text-xs text-text-muted">出品日</span><p className="text-sm font-medium mt-0.5">{formatRelativeTime(product.createdAt)}</p></div>
        </div>

        {/* Description */}
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-2">商品説明</h2>
          <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">{product.description}</p>
        </div>

        {/* Seller Info */}
        <div className="gradient-border rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-card overflow-hidden border border-border">
              {product.seller?.image ? <img src={product.seller.image} alt="" className="w-full h-full object-cover" /> : (
                <div className="w-full h-full flex items-center justify-center text-lg font-bold text-text-muted">{product.seller?.name?.[0] || "?"}</div>
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold">{product.seller?.name}</p>
              <div className="flex gap-3 text-xs text-text-muted mt-0.5">
                <span>出品 {product.seller?._count?.products || 0}</span>
                <span>フォロワー {product.seller?._count?.followers || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">コメント ({comments.length})</h2>
          {session?.user && (
            <form onSubmit={handleComment} className="flex gap-2 mb-4">
              <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="コメントを入力..." className="flex-1 text-sm py-2" />
              <button type="submit" className="btn-primary py-2 px-4 text-sm" disabled={!newComment.trim()}>送信</button>
            </form>
          )}
          <div className="space-y-3">
            {comments.length === 0 ? <p className="text-text-muted text-sm text-center py-4">コメントはまだありません</p> :
              comments.map((c: any) => (
                <div key={c.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-card flex-shrink-0 flex items-center justify-center text-xs font-bold text-text-muted">{c.user?.name?.[0] || "?"}</div>
                  <div>
                    <div className="flex items-center gap-2"><span className="text-sm font-medium">{c.user?.name}</span><span className="text-xs text-text-muted">{formatRelativeTime(c.createdAt)}</span></div>
                    <p className="text-sm text-text-secondary mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      {!isOwner && product.status === "ACTIVE" && (
        <div className="fixed bottom-16 left-0 right-0 p-4 glass-strong z-40">
          <div className="flex gap-3 max-w-lg mx-auto">
            <button onClick={handleChat} className="btn-secondary flex-1">💬 チャット</button>
            <button onClick={handlePurchase} disabled={purchasing} className="btn-primary flex-[2] disabled:opacity-50">{purchasing ? "処理中..." : `購入手続きへ ${formatPrice(product.price)}`}</button>
          </div>
        </div>
      )}
    </div>
  );
}
