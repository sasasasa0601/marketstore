import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }
  const { productId, duration } = await req.json();
  await prisma.viewHistory.create({
    data: { userId: session.user.id, productId, duration: duration || 0 },
  });
  return NextResponse.json({ success: true });
}
