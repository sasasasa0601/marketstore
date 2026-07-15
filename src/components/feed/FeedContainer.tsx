"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import FeedCard from "./FeedCard";
import type { ProductWithRelations } from "@/types";

export default function FeedContainer() {
  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const res = await fetch('/api/feed?limit=20');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Feed fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const scrollTop = containerRef.current.scrollTop;
    const itemHeight = containerRef.current.clientHeight;
    const newIndex = Math.round(scrollTop / itemHeight);
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  }, [activeIndex]);

  if (loading) {
    return (
      <div className="h-[calc(100vh-7.5rem)] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-text-muted text-sm">For Youを読み込み中...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="h-[calc(100vh-7.5rem)] flex flex-col items-center justify-center gap-4 px-8">
        <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center">
          <svg className="w-10 h-10 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold">まだ商品がありません</h2>
        <p className="text-text-muted text-sm text-center">最初の出品者になりませんか？</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-[calc(100vh-7.5rem)] feed-snap hide-scrollbar"
      onScroll={handleScroll}
    >
      {products.map((product, index) => (
        <FeedCard key={product.id} product={product} isActive={index === activeIndex} />
      ))}
    </div>
  );
}
