"use client";

import Image from "next/image";
import { Minus, Plus } from "lucide-react";

import { type Product } from "@/data/products";
import { useCart } from "@/context/cart-context";
import { formatKRW } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, removeItem, getQuantity } = useCart();
  const quantity = getQuantity(product.id);

  return (
    <Card className="overflow-hidden border-amber-100/10 bg-card/90">
      <div className="relative aspect-[4/3] bg-emerald-950/60">
        <Image src={product.image} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 50vw, 280px" />
        <span className="absolute left-3 top-3 rounded-md bg-black/45 px-2.5 py-1 text-xs font-medium text-amber-100 backdrop-blur">
          {product.accent}
        </span>
      </div>
      <div className="space-y-3 p-3">
        <div className="min-h-[86px] space-y-1">
          <h2 className="text-[15px] font-bold leading-snug text-foreground">{product.name}</h2>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.description}</p>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-extrabold text-amber-100">{formatKRW(product.price)}</p>
            <p className="text-xs text-muted-foreground">{product.unit}</p>
          </div>
          <div className="flex h-10 items-center rounded-md border border-amber-100/15 bg-emerald-950/70">
            <Button
              aria-label={`Remove ${product.name}`}
              className="h-10 w-9 rounded-r-none"
              disabled={quantity === 0}
              size="icon"
              variant="ghost"
              onClick={() => removeItem(product.id)}
            >
              <Minus size={16} />
            </Button>
            <span className="w-7 text-center text-sm font-bold text-amber-100">{quantity}</span>
            <Button
              aria-label={`Add ${product.name}`}
              className="h-10 w-9 rounded-l-none"
              size="icon"
              variant="ghost"
              onClick={() => addItem(product.id)}
            >
              <Plus size={16} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
