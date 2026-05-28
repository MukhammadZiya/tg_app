import { Sparkles } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { products } from "@/data/products";

export default function CatalogPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-28 pt-5">
      <section className="mb-5 rounded-lg border border-amber-100/10 bg-emerald-950/45 p-4 shadow-apothecary">
        <div className="mb-3 inline-flex items-center gap-2 rounded-md bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100">
          <Sparkles size={14} />
          Koreyadagi o&apos;zbeklar uchun
        </div>
        <h1 className="text-2xl font-extrabold leading-tight text-foreground">VegukGangs dorivor giyohlar do&apos;koni</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Osh, tog&apos; choyi va milliy dasturxon hidini eslatadigan saralangan ziravorlar.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}
