import { cn } from "@/lib/utils";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { caller } from "@/trpc/server";
import { CheckoutButton } from "@/modules/checkout/ui/components/checkout-button";

interface Props {
  children: React.ReactNode;
}

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["700"],
});

const Layout = async ({ children }: Props) => {
  const session = await caller.auth.session();
  const user = session?.user;

  return (
    <>
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col">
        <nav className="h-20 border-b font-medium bg-white">
          <div
            className="max-w-(--breakpoint-xl) mx-auto flex justify-between items-center h-full px-4
        lg:px-12"
          >
            <p className="text-xl">{user ? user.username : "Guest"}</p>
            <CheckoutButton user={user?.username ?? ""} />
          </div>
        </nav>
        <div className="flex-1">
          <div className="max-w-(--breakpoint-xl) mx-auto">{children}</div>
        </div>
        <footer className="border-t font-medium bg-white">
          <div
            className="max-w-(--breakpoint-xl) mx-auto flex items-center h-full gap-2 px-4 py-6
        lg:px-12"
          >
            <p>Powered by</p>

            <Link href="/">
              <span className={cn("text-2xl font-semibold", poppins.className)}>
                Casa
              </span>
            </Link>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Layout;
