import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const room = await prisma.chatRoom.findUnique({ where: { id: roomId } });
  if (!room || (room.buyerId !== session.user.id && room.sellerId !== session.user.id)) {
    return NextResponse.json({ error: 'アクセス権限がありません' }, { status: 403 });
  }

  // Mark messages as read
  await prisma.message.updateMany({
    where: { chatRoomId: roomId, senderId: { not: session.user.id }, isRead: false },
    data: { isRead: true },
  });

  const messages = await prisma.message.findMany({
    where: { chatRoomId: roomId },
    include: { sender: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json(messages);
}

export async function POST(req: Request, { params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const { content } = await req.json();
  if (!content?.trim()) {
    return NextResponse.json({ error: 'メッセージを入力してください' }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: { content: content.trim(), senderId: session.user.id, chatRoomId: roomId },
    include: { sender: { select: { id: true, name: true, image: true } } },
  });

  await prisma.chatRoom.update({ where: { id: roomId }, data: { updatedAt: new Date() } });

  return NextResponse.json(message, { status: 201 });
}
