import { NextResponse } from 'next/server';
import { getTrendingProducts } from '@/lib/recommend';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get('limit') || '20');

  try {
    const products = await getTrendingProducts(limit);
    return NextResponse.json(products);
  } catch (error) {
    console.error('Trending error:', error);
    return NextResponse.json([], { status: 200 });
  }
}
