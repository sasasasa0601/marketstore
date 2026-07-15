import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { displayOrder: 'asc' } },
      seller: { select: { id: true, name: true, image: true, bio: true, createdAt: true, _count: { select: { products: true, followers: true } } } },
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true, favorites: true } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: '商品が見つかりません' }, { status: 404 });
  }

  let isLiked = false;
  let isFavorited = false;
  let isFollowing = false;

  if (session?.user?.id) {
    const [like, favorite, follow] = await Promise.all([
      prisma.like.findUnique({ where: { userId_productId: { userId: session.user.id, productId: id } } }),
      prisma.favorite.findUnique({ where: { userId_productId: { userId: session.user.id, productId: id } } }),
      prisma.follow.findUnique({ where: { followerId_followingId: { followerId: session.user.id, followingId: product.sellerId } } }),
    ]);
    isLiked = !!like;
    isFavorited = !!favorite;
    isFollowing = !!follow;

    // Record view
    await prisma.viewHistory.create({
      data: { userId: session.user.id, productId: id },
    });
    await prisma.product.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  }

  return NextResponse.json({ ...product, isLiked, isFavorited, isFollowing });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product || product.sellerId !== session.user.id) {
    return NextResponse.json({ error: '権限がありません' }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      price: body.price,
      condition: body.condition,
      categoryId: body.categoryId,
    },
    include: { images: true, category: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product || (product.sellerId !== session.user.id && (session.user as any).role !== 'ADMIN')) {
    return NextResponse.json({ error: '権限がありません' }, { status: 403 });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
