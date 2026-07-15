import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getRecommendedProducts, getTrendingProducts } from '@/lib/recommend';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get('limit') || '20');
  const session = await auth();

  try {
    let products;
    if (session?.user?.id) {
      products = await getRecommendedProducts(session.user.id, limit);
    } else {
      products = await prisma.product.findMany({
        where: { status: 'ACTIVE' },
        include: {
          images: { orderBy: { displayOrder: 'asc' }, take: 1 },
          seller: { select: { id: true, name: true, image: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    }

    // Add like/favorite status for logged-in user
    if (session?.user?.id && products.length > 0) {
      const productIds = products.map((p: any) => p.id);
      const [likes, favorites] = await Promise.all([
        prisma.like.findMany({ where: { userId: session.user.id, productId: { in: productIds } } }),
        prisma.favorite.findMany({ where: { userId: session.user.id, productId: { in: productIds } } }),
      ]);
      const likedIds = new Set(likes.map(l => l.productId));
      const favIds = new Set(favorites.map(f => f.productId));
      products = products.map((p: any) => ({ ...p, isLiked: likedIds.has(p.id), isFavorited: favIds.has(p.id) }));
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error('Feed error:', error);
    return NextResponse.json([], { status: 200 });
  }
}
