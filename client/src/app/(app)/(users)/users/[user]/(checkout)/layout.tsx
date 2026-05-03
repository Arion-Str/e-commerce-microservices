import { Navbar } from "@/modules/checkout/ui/components/navbar";
import { Poppins } from "next/font/google";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Props {
  children: React.ReactNode;
  params: Promise<{ user: string }>;
}

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["700"],
});

const Layout = async ({ children, params }: Props) => {
  const { user } = await params;

  return (
    <>
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col">
        <Navbar user={user} />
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