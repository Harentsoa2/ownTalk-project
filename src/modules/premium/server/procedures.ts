import { eq, count } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import {
  createPolarCheckout,
  getPolarCustomerState,
  getPolarProduct,
  listPolarProducts,
} from "@/lib/polar-api";
import { agents, meetings } from "@/db/schema";
import {
  createTRPCRouter,
  protectedProcedure,
} from "@/trpc/init";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL;

const getRequestOrigin = async () => {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const referer = requestHeaders.get("referer");

  if (origin) {
    return origin;
  }

  if (referer) {
    return new URL(referer).origin;
  }

  return appUrl;
};

export const premiumRouter = createTRPCRouter({
  createCheckout: protectedProcedure
    .input(
      z.object({
        productId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const requestOrigin = await getRequestOrigin();

      if (!requestOrigin) {
        throw new Error("Missing NEXT_PUBLIC_APP_URL or BETTER_AUTH_URL");
      }

      const checkout = await createPolarCheckout({
        customerExternalId: ctx.auth.user.id,
        products: [input.productId],
        successUrl: new URL("/upgrade", requestOrigin).toString(),
      });

      return { url: checkout.url };
    }),
  getCurrentSubscription: protectedProcedure.query(async ({ ctx }) => {
    const customer = await getPolarCustomerState(ctx.auth.user.id);

    const subscription = customer.activeSubscriptions[0];

    if (!subscription) {
      return null;
    }

    const product = await getPolarProduct(subscription.productId);

    return product;
  }),
  getProducts: protectedProcedure.query(async () => {
    return listPolarProducts();
  }),
  getFreeUsage: protectedProcedure.query(async ({ ctx }) => {
    const customer = await getPolarCustomerState(ctx.auth.user.id);

    const subscription = customer.activeSubscriptions[0];

    if (subscription) {
      return null;
    }

    const [userMeetings] = await db
      .select({
        count: count(meetings.id),
      })
      .from(meetings)
      .where(eq(meetings.userId, ctx.auth.user.id));

    const [userAgents] = await db
      .select({
        count: count(agents.id),
      })
      .from(agents)
      .where(eq(agents.userId, ctx.auth.user.id));

    return {
      meetingCount: userMeetings.count,
      agentCount: userAgents.count,
    };
  })
});
