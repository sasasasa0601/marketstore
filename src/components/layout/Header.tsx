"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";

export default function Header() {
  const { data: session } = useSession();
  const [showNotif, setShowNotif] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-strong safe-top max-w-md mx-auto border-x border-border/30">
      <div className="flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-lg font-bold gradient-text hidden sm:block">Market Place</span>
        </Link>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 rounded-full hover:bg-card transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full"></span>
              </button>
              <Link href="/mypage" className="w-8 h-8 rounded-full bg-card overflow-hidden border border-border hover:border-primary transition-colors">
                {session.user?.image ? (
                  <img src={session.user.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted text-xs font-bold">
                    {session.user?.name?.[0] || "U"}
                  </div>
                )}
              </Link>
            </>
          ) : (
            <Link href="/login" className="btn-primary text-xs py-2 px-4">
              ログイン
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
