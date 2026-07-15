import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const rooms = await prisma.chatRoom.findMany({
    where: { OR: [{ buyerId: session.user.id }, { sellerId: session.user.id }] },
    include: {
      buyer: { select: { id: true, name: true, image: true } },
      seller: { select: { id: true, name: true, image: true } },
      product: { include: { images: { take: 1 } } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json(rooms);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const { productId } = await req.json();
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: '商品が見つかりません' }, { status: 404 });
  }

  const existing = await prisma.chatRoom.findUnique({
    where: {
      buyerId_sellerId_productId: {
        buyerId: session.user.id,
        sellerId: product.sellerId,
        productId,
      },
    },
  });

  if (existing) {
    return NextResponse.json(existing);
  }

  const room = await prisma.chatRoom.create({
    data: { buyerId: session.user.id, sellerId: product.sellerId, productId },
  });

  return NextResponse.json(room, { status: 201 });
}
