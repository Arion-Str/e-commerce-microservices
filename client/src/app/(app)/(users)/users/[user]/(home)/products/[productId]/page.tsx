import { ProductView } from "@/modules/products/ui/views/product-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";


interface Props {
  params: Promise<{ productId: string; user: string }>;
}

export const dynamic = "force-dynamic";

const Page = async ({ params }: Props) => {

  const { productId, user } = await params;

  const queryClient = getQueryClient();

  void queryClient.prefetchQuery(
    trpc.products.getOne.queryOptions({ id: productId }));
  

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<p>Loading...</p>}>
        <ProductView productId={productId} user={user}/>
      </Suspense>
    </HydrationBoundary>
  );
};

export default Page;
