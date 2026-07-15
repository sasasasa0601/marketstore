"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const CONDITIONS = [
  { value: "NEW", label: "新品・未使用" },
  { value: "LIKE_NEW", label: "未使用に近い" },
  { value: "GOOD", label: "目立った傷や汚れなし" },
  { value: "FAIR", label: "やや傷や汚れあり" },
  { value: "POOR", label: "傷や汚れあり" },
];

export default function NewProductPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [categories, setCategories] = useState<any[]>([]);
  const [images, setImages] = useState<{ url: string; publicId?: string }[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("GOOD");
  const [categoryId, setCategoryId] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => setCategories(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) {
          setImages((prev) => [...prev, { url: data.url, publicId: data.publicId }]);
        }
      } catch {
        const reader = new FileReader();
        reader.onload = (ev) => { setImages((prev) => [...prev, { url: ev.target?.result as string }]); };
        reader.readAsDataURL(file);
      }
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) { setError("商品画像を追加してください"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, price: parseInt(price), condition, categoryId, images, tags: tags.split(",").map((t) => t.trim()).filter(Boolean) }),
      });
      if (!res.ok) { const d = await res.json(); setError(d.error || "出品に失敗しました"); return; }
      const product = await res.json();
      router.push(`/products/${product.id}`);
    } catch { setError("出品に失敗しました"); } finally { setLoading(false); }
  };

  if (status === "loading") return null;

  return (
    <div className="px-4 py-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-6 gradient-text">商品を出品</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm">{error}</div>}

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">商品画像</label>
          <div className="flex gap-3 flex-wrap">
            {images.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-border">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 w-5 h-5 bg-danger rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
            {images.length < 10 && (
              <label className="w-20 h-20 rounded-xl border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center cursor-pointer transition-colors">
                {uploading ? <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" /> : (
                  <><svg className="w-6 h-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg><span className="text-[10px] text-text-muted mt-0.5">追加</span></>
                )}
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              </label>
            )}
          </div>
        </div>

        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">商品名</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="商品名を入力" required className="w-full" /></div>
        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">商品説明</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="商品の説明を入力" required rows={4} className="w-full resize-none" /></div>

        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">カテゴリー</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full">
            <option value="">選択してください</option>
            {categories.map((cat: any) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>

        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">商品の状態</label>
          <div className="grid grid-cols-2 gap-2">
            {CONDITIONS.map((c) => (
              <button key={c.value} type="button" onClick={() => setCondition(c.value)}
                className={`p-2.5 rounded-xl text-sm text-center transition-all ${condition === c.value ? "bg-primary/20 border border-primary/50 text-primary" : "bg-card border border-border text-text-secondary hover:border-primary/30"}`}>{c.label}</button>
            ))}
          </div>
        </div>

        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">価格</label>
          <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">¥</span>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="100" required min={100} max={9999999} className="w-full pl-8" />
          </div>
        </div>

        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">タグ（カンマ区切り）</label><input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="例: ナイキ, スニーカー, 27cm" className="w-full" /></div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-50">{loading ? "出品中..." : "出品する"}</button>
      </form>
    </div>
  );
}
