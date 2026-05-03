import { Button } from "@/components/ui/button";
import { generateUserURL } from "@/lib/utils";
import Link from "next/link";

interface Props {
  user: string;
}

export const Navbar = ({ user }: Props) => {
  return (
    <nav className="h-20 border-b font-medium bg-white">
      <div className="max-w-(--breakpoint-xl) mx-auto flex justify-between items-center h-full px-4 lg:px-12">
        <p className="text-xl">Checkout</p>
        <Button variant="elevated" asChild>
          <Link href={generateUserURL(user)}>
            Continue Shopping
          </Link>
        </Button>
      </div>
    </nav>
  );
};
