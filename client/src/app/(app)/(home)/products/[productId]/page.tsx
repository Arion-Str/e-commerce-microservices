import { ProductView } from "@/modules/products/ui/views/product-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

interface Props {
  params: Promise<{ productId: string }>;
}

const Page = async ({ params }: Props) => {
  const { productId } = await params;
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(
    trpc.products.getOne.queryOptions({
      id: productId,
    }),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const session = queryClient.getQueryData(trpc.auth.session.queryOptions().queryKey,) as any | undefined;
  const user = session?.user ?? null;

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductView productId={productId} user={user} />
    </HydrationBoundary>
  );
};

export default Page;
