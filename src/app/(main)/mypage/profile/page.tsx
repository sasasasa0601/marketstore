"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation";
export default function ProfilePage() {
  const { data: session, status, update } = useSession(); const router = useRouter();
  const [name, setName] = useState(""); const [bio, setBio] = useState(""); const [saving, setSaving] = useState(false); const [success, setSuccess] = useState(false);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); if (session?.user) { setName(session.user.name || ""); setBio((session.user as any).bio || ""); } }, [status, session, router]);
  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setSaving(true); setSuccess(false);
    try { await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, bio }) }); await update(); setSuccess(true); setTimeout(() => setSuccess(false), 3000); } catch {} finally { setSaving(false); } };
  if (status === "loading") return null;
  return (
    <div className="px-4 py-4 max-w-lg mx-auto"><h1 className="text-xl font-bold mb-6">プロフィール編集</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        {success && <div className="p-3 rounded-xl bg-success/10 border border-success/30 text-success text-sm">プロフィールを更新しました</div>}
        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">ニックネーム</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full" /></div>
        <div><label className="block text-sm font-medium text-text-secondary mb-1.5">自己紹介</label><textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="w-full resize-none" placeholder="自己紹介を入力" /></div>
        <button type="submit" disabled={saving} className="btn-primary w-full py-3 disabled:opacity-50">{saving ? "保存中..." : "保存する"}</button>
      </form>
    </div>
  );
}
