"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import type { ProductWithRelations } from "@/types";

interface FeedCardProps {
  product: ProductWithRelations;
  isActive?: boolean;
}

export default function FeedCard({ product, isActive = false }: FeedCardProps) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(product.isLiked || false);
  const [likeCount, setLikeCount] = useState(product._count?.likes || 0);
  const [favorited, setFavorited] = useState(product.isFavorited || false);
  const [showComments, setShowComments] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);
  const viewStartRef = useRef<number>(Date.now());

  useEffect(() => {
    if (isActive) {
      viewStartRef.current = Date.now();
    } else {
      const duration = Math.floor((Date.now() - viewStartRef.current) / 1000);
      if (duration > 0 && session?.user) {
        fetch('/api/history/view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: product.id, duration }),
        }).catch(() => {});
      }
    }
  }, [isActive, product.id, session?.user]);

  const handleLike = async () => {
    if (!session?.user) return;
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 600);
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : prev - 1);
    try {
      await fetch(`/api/likes/${product.id}`, { method: 'POST' });
    } catch {
      setLiked(!newLiked);
      setLikeCount(prev => newLiked ? prev - 1 : prev + 1);
    }
  };

  const handleFavorite = async () => {
    if (!session?.user) return;
    const newFav = !favorited;
    setFavorited(newFav);
    try {
      await fetch(`/api/favorites/${product.id}`, { method: 'POST' });
    } catch {
      setFavorited(!newFav);
    }
  };

  const imageUrl = product.images?.[0]?.url || '/images/placeholder.svg';

  return (
    <div className="feed-item relative w-full h-[calc(100vh-7.5rem)] bg-surface snap-start snap-always">
      {/* Product Image */}
      <div className="absolute inset-0">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
      </div>

      {/* Right Side Actions */}
      <div className="absolute right-3 bottom-32 flex flex-col items-center gap-5 z-10">
        {/* Seller Avatar */}
        <Link href={`/mypage`} className="relative">
          <div className="w-11 h-11 rounded-full border-2 border-primary overflow-hidden">
            {product.seller?.image ? (
              <img src={product.seller.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                {product.seller?.name?.[0] || "?"}
              </div>
            )}
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full gradient-primary flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </Link>

        {/* Like */}
        <button onClick={handleLike} className="flex flex-col items-center gap-1">
          <div className={heartAnim ? 'heart-beat' : ''}>
            <svg className={`w-8 h-8 transition-colors ${liked ? 'text-danger fill-danger' : 'text-white'}`}
              fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <span className="text-white text-xs font-medium">{likeCount}</span>
        </button>

        {/* Comments */}
        <button onClick={() => setShowComments(!showComments)} className="flex flex-col items-center gap-1">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-white text-xs font-medium">{product._count?.comments || 0}</span>
        </button>

        {/* Favorite */}
        <button onClick={handleFavorite} className="flex flex-col items-center gap-1">
          <svg className={`w-8 h-8 transition-colors ${favorited ? 'text-warning fill-warning' : 'text-white'}`}
            fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>

        {/* Share */}
        <button className="flex flex-col items-center gap-1">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </div>

      {/* Bottom Info */}
      <div className="absolute bottom-4 left-4 right-16 z-10">
        <Link href={`/products/${product.id}`}>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-white glow-text-purple">
                {formatPrice(product.price)}
              </span>
              {product.status === 'SOLD' && (
                <span className="badge badge-danger text-xs">SOLD</span>
              )}
            </div>
            <h3 className="text-white text-base font-semibold line-clamp-2">{product.name}</h3>
            <div className="flex items-center gap-2">
              <span className="text-text-secondary text-sm">@{product.seller?.name || '匿名'}</span>
              {product.category && (
                <span className="badge badge-accent text-[10px]">#{product.category.name}</span>
              )}
            </div>
          </div>
        </Link>
      </div>

      {/* Comments Sheet */}
      {showComments && (
        <CommentsSheet productId={product.id} onClose={() => setShowComments(false)} />
      )}
    </div>
  );
}

function CommentsSheet({ productId, onClose }: { productId: string; onClose: () => void }) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products/${productId}/comments`)
      .then(r => r.json())
      .then(setComments)
      .finally(() => setLoading(false));
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !session?.user) return;
    try {
      const res = await fetch(`/api/products/${productId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment }),
      });
      const comment = await res.json();
      setComments(prev => [comment, ...prev]);
      setNewComment("");
    } catch {}
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-20 slide-up" onClick={(e) => e.stopPropagation()}>
      <div className="bg-surface rounded-t-2xl max-h-[60vh] flex flex-col border-t border-border">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold">コメント ({comments.length})</h3>
          <button onClick={onClose} className="p-1 hover:bg-card rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center text-text-muted py-8">読み込み中...</div>
          ) : comments.length === 0 ? (
            <div className="text-center text-text-muted py-8">コメントはまだありません</div>
          ) : (
            comments.map((c: any) => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-card flex-shrink-0 flex items-center justify-center text-xs font-bold text-text-muted">
                  {c.user?.name?.[0] || "?"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{c.user?.name}</span>
                    <span className="text-xs text-text-muted">
                      {new Date(c.createdAt).toLocaleDateString('ja-JP')}
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary mt-0.5">{c.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
        {session?.user && (
          <form onSubmit={handleSubmit} className="p-3 border-t border-border flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="コメントを入力..."
              className="flex-1 text-sm py-2"
            />
            <button type="submit" className="btn-primary py-2 px-4 text-sm" disabled={!newComment.trim()}>
              送信
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
