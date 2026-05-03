"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "../../hooks/use-cart";
import Link from "next/link";
import { cn, generateUserURL } from "@/lib/utils";
import { ShoppingCartIcon } from "lucide-react";

interface CheckoutButtonProps {
  className?: string;
  hideIfEmpty?: boolean;
  user: string;
}

export const CheckoutButton = ({
  className,
  hideIfEmpty,
  user,
}: CheckoutButtonProps) => {
  const { totalItems } = useCart(user);

  if (hideIfEmpty && totalItems === 0) return null;

  return (
    <Button variant="elevated" asChild className={cn("bg-white", className)}>
      <Link href={`${generateUserURL(user)}/checkout`}>
        <ShoppingCartIcon /> {totalItems > 0 ? totalItems : ""}
      </Link>
    </Button>
  );
};
