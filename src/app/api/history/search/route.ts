import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }
  const { query } = await req.json();
  if (query?.trim()) {
    await prisma.searchHistory.create({ data: { userId: session.user.id, query: query.trim() } });
  }
  return NextResponse.json({ success: true });
}
