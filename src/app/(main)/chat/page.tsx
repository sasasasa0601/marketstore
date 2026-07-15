"use client";
import { useState, useEffect } from "react"; import { useSession } from "next-auth/react"; import { useRouter } from "next/navigation"; import Link from "next/link"; import { formatRelativeTime } from "@/lib/utils";
export default function ChatListPage() {
  const { data: session, status } = useSession(); const router = useRouter(); const [rooms, setRooms] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  useEffect(() => { fetch("/api/chat/rooms").then(r => r.json()).then(d => setRooms(Array.isArray(d) ? d : [])).finally(() => setLoading(false)); }, []);
  if (status === "loading") return null;
  return (
    <div className="px-4 py-4 max-w-lg mx-auto"><h1 className="text-xl font-bold mb-4">チャット</h1>
      {loading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="flex gap-3 p-3 rounded-xl bg-card"><div className="w-12 h-12 shimmer rounded-full" /><div className="flex-1 space-y-2"><div className="h-3 shimmer rounded w-1/2" /><div className="h-3 shimmer rounded w-3/4" /></div></div>)}</div>
      : rooms.length === 0 ? <div className="text-center py-16"><p className="text-text-muted">チャットはまだありません</p></div>
      : <div className="space-y-2">{rooms.map((room: any) => {
          const otherUser = room.buyerId === session?.user?.id ? room.seller : room.buyer;
          const lastMsg = room.messages?.[0];
          return (
            <Link key={room.id} href={`/chat/${room.id}`} className="flex gap-3 p-3 rounded-xl bg-card border border-border hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-full bg-surface flex-shrink-0 flex items-center justify-center overflow-hidden">{otherUser?.image ? <img src={otherUser.image} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-text-muted">{otherUser?.name?.[0] || "?"}</span>}</div>
              <div className="flex-1 min-w-0"><div className="flex justify-between items-center"><span className="font-medium text-sm">{otherUser?.name}</span>{lastMsg && <span className="text-[10px] text-text-muted">{formatRelativeTime(lastMsg.createdAt)}</span>}</div>
                <p className="text-xs text-text-muted truncate mt-0.5">{lastMsg?.content || room.product?.name || "メッセージなし"}</p></div>
            </Link>);
        })}</div>}
    </div>
  );
}
