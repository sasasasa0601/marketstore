import { prisma } from './prisma';

interface ScoreMap {
  [key: string]: number;
}

const WEIGHTS = {
  PURCHASE: 10.0,
  FAVORITE: 5.0,
  COMMENT: 4.0,
  LIKE: 3.0,
  SEARCH_MATCH: 2.0,
  VIEW_LONG: 1.5,
  VIEW_SHORT: 0.5,
};

const DECAY_HALF_LIFE_DAYS = 7;

function timeDecay(date: Date): number {
  const now = new Date();
  const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, diffDays / DECAY_HALF_LIFE_DAYS);
}

export async function getRecommendedProducts(userId: string, limit: number = 20) {
  const categoryScores: ScoreMap = {};
  const tagScores: ScoreMap = {};
  const sellerScores: ScoreMap = {};
  const pricePoints: number[] = [];

  const [likes, favorites, orders, views, comments, searches] = await Promise.all([
    prisma.like.findMany({
      where: { userId },
      include: { product: { include: { tags: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.favorite.findMany({
      where: { userId },
      include: { product: { include: { tags: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.order.findMany({
      where: { buyerId: userId },
      include: { product: { include: { tags: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.viewHistory.findMany({
      where: { userId },
      include: { product: { include: { tags: true } } },
      orderBy: { viewedAt: 'desc' },
      take: 200,
    }),
    prisma.comment.findMany({
      where: { userId },
      include: { product: { include: { tags: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { searchedAt: 'desc' },
      take: 50,
    }),
  ]);

  for (const order of orders) {
    const decay = timeDecay(order.createdAt);
    const score = WEIGHTS.PURCHASE * decay;
    categoryScores[order.product.categoryId] = (categoryScores[order.product.categoryId] || 0) + score;
    sellerScores[order.product.sellerId] = (sellerScores[order.product.sellerId] || 0) + score;
    pricePoints.push(order.product.price);
    for (const pt of order.product.tags) {
      tagScores[pt.tagId] = (tagScores[pt.tagId] || 0) + score;
    }
  }

  for (const fav of favorites) {
    const decay = timeDecay(fav.createdAt);
    const score = WEIGHTS.FAVORITE * decay;
    categoryScores[fav.product.categoryId] = (categoryScores[fav.product.categoryId] || 0) + score;
    pricePoints.push(fav.product.price);
    for (const pt of fav.product.tags) {
      tagScores[pt.tagId] = (tagScores[pt.tagId] || 0) + score;
    }
  }

  for (const like of likes) {
    const decay = timeDecay(like.createdAt);
    const score = WEIGHTS.LIKE * decay;
    categoryScores[like.product.categoryId] = (categoryScores[like.product.categoryId] || 0) + score;
    for (const pt of like.product.tags) {
      tagScores[pt.tagId] = (tagScores[pt.tagId] || 0) + score;
    }
  }

  for (const comment of comments) {
    const decay = timeDecay(comment.createdAt);
    const score = WEIGHTS.COMMENT * decay;
    categoryScores[comment.product.categoryId] = (categoryScores[comment.product.categoryId] || 0) + score;
  }

  for (const view of views) {
    const decay = timeDecay(view.viewedAt);
    const weight = view.duration >= 10 ? WEIGHTS.VIEW_LONG : WEIGHTS.VIEW_SHORT;
    const score = weight * decay;
    categoryScores[view.product.categoryId] = (categoryScores[view.product.categoryId] || 0) + score;
    for (const pt of view.product.tags) {
      tagScores[pt.tagId] = (tagScores[pt.tagId] || 0) + score;
    }
  }

  let minPrice = 0;
  let maxPrice = Infinity;
  if (pricePoints.length > 0) {
    pricePoints.sort((a, b) => a - b);
    const q1 = pricePoints[Math.floor(pricePoints.length * 0.25)];
    const q3 = pricePoints[Math.floor(pricePoints.length * 0.75)];
    const iqr = q3 - q1;
    minPrice = Math.max(0, q1 - iqr * 1.5);
    maxPrice = q3 + iqr * 1.5;
  }

  const searchKeywords = searches.map(s => s.query.toLowerCase());

  const candidates = await prisma.product.findMany({
    where: { status: 'ACTIVE', sellerId: { not: userId } },
    include: {
      tags: true,
      images: { orderBy: { displayOrder: 'asc' }, take: 1 },
      seller: { select: { id: true, name: true, image: true } },
      _count: { select: { likes: true, comments: true } },
    },
    take: 200,
    orderBy: { createdAt: 'desc' },
  });

  const scored = candidates.map(product => {
    let score = 0;
    score += categoryScores[product.categoryId] || 0;
    for (const pt of product.tags) {
      score += tagScores[pt.tagId] || 0;
    }
    score += sellerScores[product.sellerId] || 0;
    if (pricePoints.length > 0 && product.price >= minPrice && product.price <= maxPrice) {
      score += 2;
    }
    const productText = `${product.name} ${product.description}`.toLowerCase();
    for (const keyword of searchKeywords) {
      if (productText.includes(keyword)) {
        score += WEIGHTS.SEARCH_MATCH;
      }
    }
    const engagement = product._count.likes + product._count.comments;
    score += Math.log2(engagement + 1) * 0.5;
    const ageHours = (Date.now() - product.createdAt.getTime()) / (1000 * 60 * 60);
    if (ageHours < 24) score += 3;
    else if (ageHours < 72) score += 1.5;
    else if (ageHours < 168) score += 0.5;
    score += Math.random() * 2;
    return { product, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.product);
}

export async function getTrendingProducts(limit: number = 20) {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    include: {
      images: { orderBy: { displayOrder: 'asc' }, take: 1 },
      seller: { select: { id: true, name: true, image: true } },
      _count: { select: { likes: true, comments: true, viewHistories: true } },
      likes: { where: { createdAt: { gte: oneDayAgo } } },
      viewHistories: { where: { viewedAt: { gte: oneDayAgo } } },
    },
    take: 100,
    orderBy: { createdAt: 'desc' },
  });

  const scored = products.map(product => {
    const recentLikes = product.likes.length;
    const recentViews = product.viewHistories.length;
    const totalEngagement = product._count.likes + product._count.comments;
    let score = recentLikes * 5 + recentViews * 1 + totalEngagement * 0.5;
    const ageHours = (Date.now() - product.createdAt.getTime()) / (1000 * 60 * 60);
    if (ageHours < 6) score *= 2;
    else if (ageHours < 24) score *= 1.5;
    return {
      product: { ...product, likes: undefined, viewHistories: undefined },
      score,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.product);
}
