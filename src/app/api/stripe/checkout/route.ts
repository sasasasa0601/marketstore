import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
  }

  const { productId } = await req.json();
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { images: { take: 1 } },
  });

  if (!product || product.status !== 'ACTIVE') {
    return NextResponse.json({ error: '商品が見つかりません' }, { status: 404 });
  }

  if (product.sellerId === session.user.id) {
    return NextResponse.json({ error: '自分の商品は購入できません' }, { status: 400 });
  }

  const order = await prisma.order.create({
    data: { buyerId: session.user.id, productId, amount: product.price },
  });

  const checkoutSession = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'jpy',
        product_data: {
          name: product.name,
          images: product.images.length > 0 ? [product.images[0].url] : [],
        },
        unit_amount: product.price,
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.NEXTAUTH_URL}/mypage/purchases?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/products/${productId}`,
    metadata: { orderId: order.id, productId },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: checkoutSession.id },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
