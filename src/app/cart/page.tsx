"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBasket } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { formatKRW } from "@/lib/utils";

export default function CartPage() {
  const { items, total, addItem, removeItem, itemCount } = useCart();

  return (
    <main className="mx-auto max-w-3xl px-4 pb-28 pt-5">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Buyurtma savati</p>
          <h1 className="text-2xl font-extrabold text-foreground">Tanlangan mahsulotlar</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{itemCount} dona</p>
          <p className="font-bold text-amber-100">{formatKRW(total)}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <section className="rounded-lg border border-amber-100/10 bg-card p-6 text-center">
          <ShoppingBasket className="mx-auto mb-3 text-amber-100" size={34} />
          <h2 className="font-bold">Savat hozircha bo&apos;sh</h2>
          <p className="mt-2 text-sm text-muted-foreground">Katalogdan kerakli ziravorlarni tanlang.</p>
          <Button asChild className="mt-5">
            <Link href="/">Katalogga qaytish</Link>
          </Button>
        </section>
      ) : (
        <section className="space-y-3">
          {items.map(({ product, quantity }) => (
            <article key={product.id} className="flex gap-3 rounded-lg border border-amber-100/10 bg-card p-3">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-emerald-950">
                <Image src={product.image} alt={product.name} fill className="object-cover" sizes="80px" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 text-sm font-bold">{product.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{product.unit}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="font-bold text-amber-100">{formatKRW(product.price * quantity)}</p>
                  <div className="flex h-9 items-center rounded-md border border-amber-100/15 bg-emerald-950/70">
                    <Button size="icon" variant="ghost" className="h-9 w-8" onClick={() => removeItem(product.id)} aria-label="Remove item">
                      <Minus size={15} />
                    </Button>
                    <span className="w-7 text-center text-sm font-bold">{quantity}</span>
                    <Button size="icon" variant="ghost" className="h-9 w-8" onClick={() => addItem(product.id)} aria-label="Add item">
                      <Plus size={15} />
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          <div className="rounded-lg border border-amber-100/10 bg-emerald-950/55 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Jami</span>
              <span className="text-xl font-extrabold text-amber-100">{formatKRW(total)}</span>
            </div>
            <Button asChild className="mt-4 w-full">
              <Link href="/checkout">Checkout</Link>
            </Button>
          </div>
        </section>
      )}
    </main>
  );
}
