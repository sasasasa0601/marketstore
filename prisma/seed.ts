import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'ファッション', slug: 'fashion', icon: '👕', color: '#A855F7', displayOrder: 1 },
  { name: '家電・ガジェット', slug: 'electronics', icon: '📱', color: '#06B6D4', displayOrder: 2 },
  { name: '本・漫画', slug: 'books', icon: '📚', color: '#F59E0B', displayOrder: 3 },
  { name: 'ゲーム', slug: 'games', icon: '🎮', color: '#EF4444', displayOrder: 4 },
  { name: 'コスメ・美容', slug: 'beauty', icon: '💄', color: '#EC4899', displayOrder: 5 },
  { name: 'スポーツ', slug: 'sports', icon: '⚽', color: '#10B981', displayOrder: 6 },
  { name: 'インテリア', slug: 'interior', icon: '🏠', color: '#8B5CF6', displayOrder: 7 },
  { name: 'ハンドメイド', slug: 'handmade', icon: '🧵', color: '#F97316', displayOrder: 8 },
  { name: '趣味・おもちゃ', slug: 'hobby', icon: '🎨', color: '#14B8A6', displayOrder: 9 },
  { name: '食品', slug: 'food', icon: '🍜', color: '#84CC16', displayOrder: 10 },
  { name: '車・バイク', slug: 'car', icon: '🚗', color: '#6366F1', displayOrder: 11 },
  { name: 'その他', slug: 'other', icon: '📦', color: '#64748B', displayOrder: 12 },
];

const SAMPLE_PRODUCTS = [
  { name: 'Nike Air Max 90 ホワイト', description: '定番のエアマックス90。サイズ27cm、1回のみ着用の美品です。箱・タグ付き。\n\nカラー: ホワイト/ブラック\nサイズ: 27.0cm\n\n即購入OK、お値下げ不可でお願いします。', price: 12800, condition: 'LIKE_NEW' as const, categorySlug: 'fashion' },
  { name: 'iPhone 14 Pro Max 256GB', description: 'iPhone 14 Pro Max 256GB スペースブラック。\nバッテリー残量93%、画面・本体に傷なし。\nケース・フィルム付きで使用していました。\n\n付属品: 箱、ケーブル、SIMピン', price: 98000, condition: 'GOOD' as const, categorySlug: 'electronics' },
  { name: '呪術廻戦 全巻セット 0-26巻', description: '呪術廻戦の全巻セット（0巻含む27冊）です。\n本棚に並べていただけなので、日焼けもほぼなく美品です。\nまとめ売りのみ対応です。', price: 8500, condition: 'GOOD' as const, categorySlug: 'books' },
  { name: 'PS5 本体 + コントローラー2個', description: 'PlayStation5 ディスクドライブ搭載モデル。\nコントローラー2個付き。\n動作確認済み、初期化済みです。\n\n付属品: 電源ケーブル、HDMIケーブル、コントローラー×2', price: 45000, condition: 'GOOD' as const, categorySlug: 'games' },
  { name: 'CHANEL リップスティック ルージュ ココ', description: 'シャネルのルージュ ココ フラッシュ 90番。\n2回使用のみ。\n色味が合わなかったため出品します。', price: 3800, condition: 'LIKE_NEW' as const, categorySlug: 'beauty' },
  { name: 'アディダス サッカースパイク プレデター', description: 'adidas Predator Edge.1 FG\nサイズ: 26.5cm\n5回程度使用、芝でのみ使用。\nスタッドの摩耗もほぼなし。', price: 9800, condition: 'GOOD' as const, categorySlug: 'sports' },
  { name: '北欧風 テーブルランプ', description: '北欧デザインのテーブルランプ。\nウォールナット材×ファブリックシェード。\n高さ約45cm。\n1年使用、目立つ傷なし。', price: 5500, condition: 'GOOD' as const, categorySlug: 'interior' },
  { name: 'ハンドメイド レザーウォレット', description: '手縫いのヌメ革ウォレット。\nイタリアンレザー使用、経年変化を楽しめます。\n二つ折り、カード6枚収納。\n新品未使用です。', price: 15000, condition: 'NEW' as const, categorySlug: 'handmade' },
  { name: 'LEGO テクニック ランボルギーニ', description: 'レゴテクニック ランボルギーニ シアン 42115。\n開封済みですが全ピース揃っています。\n説明書付き。組立済み→分解して発送します。', price: 35000, condition: 'LIKE_NEW' as const, categorySlug: 'hobby' },
  { name: 'MacBook Air M2 ミッドナイト 8GB/256GB', description: 'MacBook Air M2チップ 2022年モデル\nカラー: ミッドナイト\nメモリ: 8GB / ストレージ: 256GB\n\nバッテリーサイクル32回、キーボード・画面きれいです。\n充電器付き。', price: 115000, condition: 'GOOD' as const, categorySlug: 'electronics' },
  { name: 'ユニクロ ウルトラライトダウン Mサイズ', description: 'UNIQLO ウルトラライトダウンジャケット\nサイズ: M\nカラー: ブラック\n\n2シーズン着用。クリーニング済み。\n収納ポーチ付き。', price: 2500, condition: 'FAIR' as const, categorySlug: 'fashion' },
  { name: 'AirPods Pro 第2世代', description: 'Apple AirPods Pro (第2世代) USB-C\n購入から3ヶ月、ほぼ未使用。\nノイズキャンセリング良好。\n箱・ケーブル付き。', price: 28000, condition: 'LIKE_NEW' as const, categorySlug: 'electronics' },
];

async function main() {
  console.log('🌱 Seeding database...');

  // Create categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: cat,
    });
  }
  console.log(`✅ ${CATEGORIES.length} categories created`);

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@marketplace.com' },
    create: {
      name: 'Admin',
      email: 'admin@marketplace.com',
      hashedPassword: adminPassword,
      role: 'ADMIN',
      bio: 'Market Place管理者',
    },
    update: {},
  });
  console.log('✅ Admin user created');

  // Create demo users
  const demoPassword = await bcrypt.hash('demo1234', 12);
  const users = [];
  const userNames = ['Yuki', 'Sora', 'Haru', 'Riku'];
  for (const name of userNames) {
    const user = await prisma.user.upsert({
      where: { email: `${name.toLowerCase()}@demo.com` },
      create: {
        name,
        email: `${name.toLowerCase()}@demo.com`,
        hashedPassword: demoPassword,
        bio: `${name}のプロフィールです。よろしくお願いします！`,
      },
      update: {},
    });
    users.push(user);
  }
  console.log(`✅ ${users.length} demo users created`);

  // Create sample products
  const categories = await prisma.category.findMany();
  const catMap = Object.fromEntries(categories.map(c => [c.slug, c.id]));

  for (let i = 0; i < SAMPLE_PRODUCTS.length; i++) {
    const sp = SAMPLE_PRODUCTS[i];
    const seller = users[i % users.length];
    const categoryId = catMap[sp.categorySlug];
    if (!categoryId) continue;

    const existing = await prisma.product.findFirst({ where: { name: sp.name, sellerId: seller.id } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        name: sp.name,
        description: sp.description,
        price: sp.price,
        condition: sp.condition,
        categoryId,
        sellerId: seller.id,
        images: {
          create: [{
            url: `https://placehold.co/800x800/1E1E2E/A855F7?text=${encodeURIComponent(sp.name.slice(0, 10))}`,
            displayOrder: 0,
          }],
        },
        viewCount: Math.floor(Math.random() * 200),
        likeCount: Math.floor(Math.random() * 50),
      },
    });
  }
  console.log(`✅ ${SAMPLE_PRODUCTS.length} sample products created`);

  console.log('\n🎉 Seed completed!');
  console.log('📧 Admin: admin@marketplace.com / admin123');
  console.log('📧 Demo users: yuki@demo.com, sora@demo.com, haru@demo.com, riku@demo.com / demo1234');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
