import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import z from "zod";
import { headers as getHeaders } from "next/headers";
import type { Sort, Where } from "payload";
import { Category, Media, User } from "@/payload-types";
import { sortValues } from "../search-params";
import { DEFAULT_LIMIT } from "@/constants";
import { TRPCError } from "@trpc/server";


export const productsRouter = createTRPCRouter({

    getOne: baseProcedure
        .input(
            z.object({
                id: z.string(),
            })
        )
        .query(async ({ ctx, input }) => {
            const headers = await getHeaders();
            const session = await ctx.db.auth({ headers });
            const product = await ctx.db.findByID({
                collection: "products",
                id: input.id,
                depth: 2,
                select: {
                    content: false,
                },
            });

            if (product.isArchived) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Product not found",
                })
            }

            let isPurchased = false;

            if (session.user) {
                const ordersData = await ctx.db.find({
                    collection: "orders",
                    pagination: false,
                    limit: 1,
                    where: {
                        and: [
                            {
                                product: {
                                    equals: input.id,
                                },
                            },
                            {
                                user: {
                                    equals: session.user.id,
                                },
                            },
                        ],
                    },
                });

                isPurchased = !!ordersData.docs[0];
            }

            const reviews = await ctx.db.find({
                collection: "reviews",
                pagination: false,
                where: {
                    product: {
                        equals: input.id,
                    },
                },
            })

            const reviewRating = 
                reviews.docs.length > 0
                ? reviews.docs.reduce((acc, review) => acc + review.rating, 0) / reviews.totalDocs
                : 0;
              
            const ratingDistribution: Record<number, number> = {
                5: 0,
                4: 0,
                3: 0,
                2: 0,
                1: 0,
            };

            if (reviews.totalDocs > 0) {
                reviews.docs.forEach((review) => {
                    const rating = review.rating;

                    if (rating >= 1 && rating <= 5) {
                        ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
                    }
                })

                Object.keys(ratingDistribution).forEach((key) => {
                    const rating = Number(key);
                    const count = ratingDistribution[rating] || 0;
                    ratingDistribution[rating] = Math.round(
                        (count / reviews.totalDocs) * 100,
                    )
                });
            }


            return {
                ...product,
                isPurchased,
                image: product.image as Media | null,
                user: product.user as User,
                reviewRating,
                reviewCount: reviews.totalDocs,
                ratingDistribution,
            };
        }),
    
    getMany: baseProcedure
        .input(
            z.object({
                category: z.string().nullable().optional(),
                minPrice: z.string().nullable().optional(),
                maxPrice: z.string().nullable().optional(),
                tags: z.array(z.string()).nullable().optional(),
                sort: z.enum(sortValues).nullable().optional(),
                limit: z.number().default(DEFAULT_LIMIT),
                cursor: z.number().default(1),
            }),
        )
        .query(async ({ ctx, input }) => {
            const where: Where = {
                isArchived: {
                    not_equals: true,
                },
            };
            let sort: Sort = "-createdAt";

            if (ctx.user) {
                where.user = { equals: ctx.user.id };
                } else {
                return {
                    docs: [],
                    page: 1,
                    totalDocs: 0,
                    totalPages: 1,
                    limit: input.limit,
                    nextPage: null,
                    prevPage: null,
                };
                }

            if (input.sort === "curated") {
                sort = "-createdAt";
            }

            if (input.sort === "hot_and_new") {
                sort = "-createdAt";
            }

            if (input.sort === "trending") {
                sort = "createdAt";
            }

            if (input.minPrice && input.maxPrice) {
                where.price = {
                    greater_than_equal: input.minPrice,
                    less_than_equal: input.maxPrice,
                }
            } else if (input.minPrice) {
                where.price = {                     
                    greater_than_equal: input.minPrice
                }
            } else if (input.maxPrice) {
                where.price = {
                    less_than_equal: input.maxPrice
                }
            }

            if (input.category) {
                const categoriesData = await ctx.db.find({
                    collection: "categories",
                    limit: 1,
                    depth: 1,
                    pagination: false,
                    where: {
                        slug: {
                            equals: input.category,
                        }
                    }
                });
                
                const formattedData = categoriesData.docs.map((doc) => ({
                    ...doc,
                    subcategories: (doc.subcategories?.docs ?? []).map((doc) => ({
                        // Because of 'depth: 1' we are confident "doc" will be a type of "Category"
                        ...(doc as Category),
                        subcategories: undefined, // We don't want subcategories of subcategories
                    }))
                }));
                
                
                const parentCategory = formattedData[0];

                if (parentCategory?.slug) {
                    const subcategorySlugs = parentCategory.subcategories
                        ?.map(subcategory => subcategory?.slug)
                        .filter(Boolean) as string[];

                    where["category.slug"] = {
                        in: [parentCategory.slug, ...subcategorySlugs]
                    };
                }
            }

            if (input.tags && input.tags.length > 0) {
                where["tags.name"] = {
                    in: input.tags,
                };
        }
        

        const data = await ctx.db.find({
            collection: "products",
            depth: 2, // Populate "category" & "image"
            where,
            sort,
            page: input.cursor,
            limit: input.limit,
            select: {
                content: false,
            },
        });
            
        
            const dataWithSummarizedReviews = await Promise.all(
                data.docs.map(async (doc) => {
                    const reviewsData = await ctx.db.find({
                        collection: "reviews",
                        pagination: false,
                        where: {
                            product: {
                                equals: doc.id,
                            },
                        },
                    })

                    return {
                        ...doc,
                        reviewCount: reviewsData.totalDocs,
                        reviewRating:
                            reviewsData.docs.length === 0
                                ? 0
                                : reviewsData.docs.reduce((acc, review) => acc + review.rating, 0) / reviewsData.totalDocs
                    }
                })
            )
            
            


        return {
            ...data,
            docs: dataWithSummarizedReviews.map((doc) => ({
                ...doc,
                image: doc.image as Media | null,
                user: doc.user as User,
           })) 
        } 
     }),
});