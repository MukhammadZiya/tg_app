export type Product = {
  id: string;
  name: string;
  price: number;
  unit: string;
  description: string;
  image: string;
  accent: string;
};

export const products: Product[] = [
  {
    id: "zira-01",
    name: "Zarafshon Tog' Zirasi (Wild Mountain Zira)",
    price: 12000,
    unit: "100g",
    description: "Osh va milliy taomlar uchun yovvoyi tog' zirasi. Tarifi yo'q, xushbo'y.",
    image: "/products/zira.svg",
    accent: "Zarafshon"
  },
  {
    id: "kiyik-01",
    name: "Premium Kiyik-Oti (Tog' Yalpizi)",
    price: 8000,
    unit: "50g",
    description: "Shifobaxsh tog' choyi va hazm qilish uchun qo'lda terilgan kiyik-oti.",
    image: "/products/kiyik-oti.svg",
    accent: "Tog' choyi"
  },
  {
    id: "navat-01",
    name: "An'anaviy Uzum Navoti (Grape Navat)",
    price: 7000,
    unit: "500g",
    description: "Foydali va shirin uzum sharbatidan tayyorlangan milliy novvot.",
    image: "/products/navat.svg",
    accent: "Milliy shirinlik"
  },
  {
    id: "osh-mix",
    name: "Usta Oshpaz Ziravorlar Aralashmasi",
    price: 9500,
    unit: "150g",
    description: "Haqiqiy to'y oshi uchun zirk, zira va maxsus kashnich urug'lari aralashmasi.",
    image: "/products/osh-mix.svg",
    accent: "To'y oshi"
  }
];
