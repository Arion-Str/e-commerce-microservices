import { initTRPC, TRPCError } from '@trpc/server';
import { getPayload } from 'payload';
import { cookies } from 'next/headers';
import config from "@payload-config";
import { cache } from 'react';
import { headers as getHeaders } from 'next/headers';

/**
 * Create the TRPC Context
 */
export const createTRPCContext = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("payload-token")?.value;

  const db = await getPayload({ config });

  let user = null;

  if (token) {
    try {
      const auth = await db.auth({
        headers: new Headers({
          Authorization: `JWT ${token}`,
        }),
      });

      user = auth.user ?? null;
    } catch {
      user = null;
    }
  }

  return { db, user };
});

// Create TRPC instance with typed context
const t = initTRPC.context<Awaited<ReturnType<typeof createTRPCContext>>>().create();

/**
 * Base helpers
 */
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

/**
 * Middleware to inject ctx correctly on every procedure
 */
export const baseProcedure = t.procedure.use(async ({ next }) => {
  const ctx = await createTRPCContext();
  return next({ ctx });
});


export const protectedProcedure = baseProcedure.use(async ({ ctx, next }) => {
  const headers = await getHeaders();
  const session = await ctx.db.auth({ headers });

  if (!session.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: "Not authenticated",
    });
  }
  
  return next({
    ctx: {
      ...ctx,
      session: {
        ...session,
        user: session.user,
      },
    },
  })
});