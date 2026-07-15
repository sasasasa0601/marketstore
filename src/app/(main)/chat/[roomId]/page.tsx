"use client";
import { useState, useEffect, useRef } from "react"; import { useParams, useRouter } from "next/navigation"; import { useSession } from "next-auth/react"; import { formatRelativeTime } from "@/lib/utils";
export default function ChatRoomPage() {
  const { roomId } = useParams(); const router = useRouter(); const { data: session, status } = useSession();
  const [messages, setMessages] = useState<any[]>([]); const [newMessage, setNewMessage] = useState(""); const [loading, setLoading] = useState(true); const [sending, setSending] = useState(false); const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  const fetchMessages = async () => { try { const res = await fetch(`/api/chat/rooms/${roomId}/messages`); const data = await res.json(); setMessages(Array.isArray(data) ? data : []); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetchMessages(); const interval = setInterval(fetchMessages, 3000); return () => clearInterval(interval); }, [roomId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  const handleSend = async (e: React.FormEvent) => { e.preventDefault(); if (!newMessage.trim() || sending) return; setSending(true);
    try { const res = await fetch(`/api/chat/rooms/${roomId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: newMessage }) });
      const msg = await res.json(); setMessages(prev => [...prev, msg]); setNewMessage(""); } catch {} finally { setSending(false); } };
  if (status === "loading" || loading) return <div className="flex items-center justify-center h-[calc(100vh-7.5rem)]"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg: any) => {
          const isMine = msg.senderId === session?.user?.id;
          return (
            <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMine ? "bg-primary text-white rounded-br-md" : "bg-card text-text border border-border rounded-bl-md"}`}>
                <p className="text-sm">{msg.content}</p>
                <p className={`text-[10px] mt-1 ${isMine ? "text-white/60" : "text-text-muted"}`}>{formatRelativeTime(msg.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSend} className="p-3 border-t border-border flex gap-2 glass-strong">
        <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="メッセージを入力..." className="flex-1 py-2.5" />
        <button type="submit" disabled={sending || !newMessage.trim()} className="btn-primary py-2.5 px-5 disabled:opacity-50">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </form>
    </div>
  );
}
