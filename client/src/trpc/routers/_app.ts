import { createTRPCRouter } from '../init';
import { tagsRouter } from '@/modules/tags/server/procedures';
import { authRouter } from '@/modules/auth/server/procedures';
import { reviewsRouter } from '@/modules/reviews/server/procedures';
import { libraryRouter } from '@/modules/library/server/procedures';
import { productsRouter } from '@/modules/products/server/procedures';
import { checkoutRouter } from '@/modules/checkout/server/procedures';
import { categoriesRouter } from '@/modules/categories/server/procedures';

export const appRouter = createTRPCRouter({
  auth: authRouter,
  tags: tagsRouter,
  checkout: checkoutRouter,
  products: productsRouter,
  library: libraryRouter,
  categories: categoriesRouter,
  reviews: reviewsRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;