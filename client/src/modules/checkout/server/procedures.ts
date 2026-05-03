import { baseProcedure, createTRPCRouter, protectedProcedure } from "@/trpc/init";
import z from "zod";
import { Media, User } from "@/payload-types";
import { TRPCError } from "@trpc/server";
import type Stripe from "stripe";
import { CheckoutMetadata, ProductMetadata } from "../types";
import { stripe } from "@/lib/stripe";


export const checkoutRouter = createTRPCRouter({

    verify: protectedProcedure
        .mutation(async ({ ctx }) => {
            const user = await ctx.db.findByID({
                collection: "users",
                id: ctx.session.user.id,
            });

            if (!user) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "User not found",
                });
            }

            const accountLink = await stripe.accountLinks.create({
                account: user.stripeAccountId,
                refresh_url: `${process.env.NEXT_PUBLIC_APP_URL!}/admin`,
                return_url: `${process.env.NEXT_PUBLIC_APP_URL!}/admin`,
                type: "account_onboarding",
            });

            if (!accountLink.url) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Failed to create verification link",
                });
            }

            return {url: accountLink.url};
        }),
    
    purchase: protectedProcedure
        .input(
            z.object({
                productIds: z.array(z.string()).min(1),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const products = await ctx.db.find({
                collection: "products",
                depth: 2,
                where: {
                    and: [
                        {
                            id: { in: input.productIds }
                        },
                        {
                            isArchived: {
                                not_equals: true,
                            },
                        },
                    ],
                },
            });

            if (products.totalDocs !== input.productIds.length) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Products not found" });
            }

            const user = ctx.session.user; // buyer
           
            if (!user.stripeDetailsSubmitted) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Stripe details not submitted",
                });
            }


            const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
                products.docs.map((product) => ({
                    quantity: 1,
                    price_data: {
                        unit_amount: product.price * 100, // Stripe handles prices in cents
                        currency: "gbp",
                        product_data: {
                            name: product.name,
                            metadata: {
                                id: product.id,
                                name: product.name,
                                price: product.price,
                            } as ProductMetadata
                        }
                    },
                }));
            
            const checkout = await stripe.checkout.sessions.create({
                customer_email: ctx.session.user.email,
                success_url: `${process.env.NEXT_PUBLIC_APP_URL}/users/${encodeURIComponent(user.id)}/checkout?success=true`,
                cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/users/${encodeURIComponent(user.id)}/checkout?cancel=true`,
                mode: "payment",
                line_items: lineItems,
                invoice_creation: {
                    enabled: true,
                },
                metadata: {
                    userId: ctx.session.user.id,
                } as CheckoutMetadata
            });

            if (!checkout.url) {
                throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create checkout session" });
            }

            return { url: checkout.url };

        }),
    
    getProducts: baseProcedure
        .input(
            z.object({
                ids: z.array(z.string()),
            }),
        )
        .query(async ({ ctx, input }) => {
        const data = await ctx.db.find({
            collection: "products",
            depth: 2, // Populate "user" and "image" fields      
            where: {
                and: [
                    {
                        id: {
                            in: input.ids
                        },
                    },
                    {
                        isArchived: {
                            not_equals: true,
                        },
                    },
                ],
            },
        });
            
        if (data.totalDocs !== input.ids.length) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Products not found" });
        }


        return {
            ...data,
            totalPrice: data.docs.reduce((acc, product) => acc + product.price, 0),
            docs: data.docs.map((doc) => ({
                ...doc,
                image: doc.image as Media | null,
                user: doc.user as User,
           })) 
        };
    }),
});