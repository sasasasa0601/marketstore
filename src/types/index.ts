import type { Product, ProductImage, User, Category, Like, Comment, Favorite, Tag, ProductTag } from '@prisma/client';

export type ProductWithRelations = Product & {
  images: ProductImage[];
  seller: Pick<User, 'id' | 'name' | 'image'>;
  category?: Category;
  tags?: (ProductTag & { tag: Tag })[];
  _count?: {
    likes: number;
    comments: number;
  };
  isLiked?: boolean;
  isFavorited?: boolean;
};

export type UserProfile = Pick<User, 'id' | 'name' | 'email' | 'image' | 'bio' | 'role' | 'createdAt'>;

export type CommentWithUser = Comment & {
  user: Pick<User, 'id' | 'name' | 'image'>;
};

export interface FeedItem {
  product: ProductWithRelations;
  score?: number;
}

export interface SearchParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  page?: number;
}
