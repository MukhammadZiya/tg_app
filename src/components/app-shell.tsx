"use client";

import Link from "next/link";
import { Leaf, ShoppingBag } from "lucide-react";

import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label="VegukGangs catalog">
          <span className="flex h-10 w-10 items-center justify-center rounded-md border border-amber-300/30 bg-emerald-950 text-amber-200">
            <Leaf size={20} />
          </span>
          <span>
            <span className="block text-base font-bold leading-tight text-foreground">VegukGangs</span>
            <span className="block text-xs text-muted-foreground">Uzbek dorivor giyohlar</span>
          </span>
        </Link>
        <Button asChild size="icon" variant="secondary" className="relative" aria-label="Open cart">
          <Link href="/cart">
            <ShoppingBag size={19} />
            {itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-300 px-1 text-[11px] font-bold text-emerald-950">
                {itemCount}
              </span>
            ) : null}
          </Link>
        </Button>
      </div>
    </header>
  );
}

export function BottomCartBar() {
  const { itemCount, total } = useCart();

  if (itemCount === 0) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/95 px-4 py-3 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Savatda {itemCount} mahsulot</p>
          <p className="font-bold text-amber-100">
            {new Intl.NumberFormat("ko-KR").format(total)} KRW
          </p>
        </div>
        <Button asChild>
          <Link href="/cart">
            <ShoppingBag size={18} />
            Savat
          </Link>
        </Button>
      </div>
    </div>
  );
}
