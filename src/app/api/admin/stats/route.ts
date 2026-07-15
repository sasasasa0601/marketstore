import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: '認証が必要です' }, { status: 401 });

  const dbUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (dbUser?.role !== 'ADMIN') return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });

  const [users, products, orders, reports] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.report.count({ where: { status: 'PENDING' } }),
  ]);

  return NextResponse.json({ users, products, orders, reports });
}
