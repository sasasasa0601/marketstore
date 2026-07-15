import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }
  const { name, bio } = await req.json();
  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { name, bio },
  });
  return NextResponse.json({ name: user.name, bio: user.bio });
}
