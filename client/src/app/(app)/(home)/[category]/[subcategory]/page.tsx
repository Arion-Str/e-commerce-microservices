import { DEFAULT_LIMIT } from "@/constants";
import { loadProductFilters } from "@/modules/products/search-params";
// import { ProductList, ProductListSkeleton } from "@/modules/products/ui/components/product-list";
import { ProductListView } from "@/modules/products/ui/views/product-list-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { SearchParams } from "nuqs";
// import { Suspense } from "react";

interface Props {
    params: Promise<{
      subcategory: string;
        
    }>,
    searchParams: Promise<SearchParams>;
}


// const Page = async ({ params }: Props) => {
//     const { subcategory } = await params;

//     const queryClient = getQueryClient();
//     void queryClient.prefetchQuery(trpc.products.getMany.queryOptions({
//       category: subcategory
//     }));
//     await queryClient.ensureQueryData(trpc.products.getMany.queryOptions({
//       category: subcategory,
//     }));

//     return (
//         <HydrationBoundary state={dehydrate(queryClient)}>
//             <Suspense fallback={<ProductListSkeleton />}>
//                 <ProductList category={subcategory}/>
//             </Suspense>
//         </HydrationBoundary>
//     );
// };
const Page = async ({ params, searchParams }: Props) => {
    const { subcategory } = await params;
    const filters = await loadProductFilters(searchParams);

    const queryClient = getQueryClient();
    void queryClient.prefetchInfiniteQuery(trpc.products.getMany.infiniteQueryOptions({
        ...filters,
        category: subcategory,
        limit: DEFAULT_LIMIT,
    }));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <ProductListView category={subcategory} />
        </HydrationBoundary>
    )
}
   

export default Page;