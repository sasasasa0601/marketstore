import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: '認証が必要です' }, { status: 401 });

  const dbUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (dbUser?.role !== 'ADMIN') return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });

  const reports = await prisma.report.findMany({
    include: {
      reporter: { select: { id: true, name: true, email: true } },
      product: { select: { id: true, name: true, sellerId: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(reports);
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: '認証が必要です' }, { status: 401 });

  const dbUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (dbUser?.role !== 'ADMIN') return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });

  const { reportId, status: reportStatus } = await req.json();
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { status: reportStatus },
  });

  return NextResponse.json(report);
}
