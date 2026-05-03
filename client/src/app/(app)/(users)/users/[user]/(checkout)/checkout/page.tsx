import { CheckoutView } from "@/modules/checkout/ui/views/checkout-view";

interface Props {
    params: Promise<{ user: string }>;
}

const Page = async ({ params }: Props) => {
    const { user } = await params;
    
    return <CheckoutView user={user} />
};

export default Page;