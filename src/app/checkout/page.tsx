"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/context/cart-context";
import { useTelegram } from "@/hooks/use-telegram";
import { formatKRW } from "@/lib/utils";

type FormState = {
  fullName: string;
  phone: string;
  postalCode: string;
  roadAddress: string;
  detailAddress: string;
  pccc: string;
};

const initialForm: FormState = {
  fullName: "",
  phone: "",
  postalCode: "",
  roadAddress: "",
  detailAddress: "",
  pccc: ""
};

function validateForm(form: FormState) {
  const errors: Partial<Record<keyof FormState, string>> = {};
  const phone = form.phone.replaceAll("-", "").trim();
  const pccc = form.pccc.trim().toUpperCase();

  if (form.fullName.trim().length < 2) {
    errors.fullName = "Ism familiyani to'liq kiriting.";
  }

  if (!/^01[016789]\d{7,8}$/.test(phone)) {
    errors.phone = "Koreya mobil raqamini to'g'ri kiriting.";
  }

  if (!/^\d{5}$/.test(form.postalCode.trim())) {
    errors.postalCode = "우편번호 5 ta raqam bo'lishi kerak.";
  }

  if (form.roadAddress.trim().length < 5) {
    errors.roadAddress = "도로명주소 kiriting.";
  }

  if (form.detailAddress.trim().length < 2) {
    errors.detailAddress = "Uy, xona yoki batafsil manzilni kiriting.";
  }

  if (!/^P\d{12}$/.test(pccc)) {
    errors.pccc = "PCCC formati: P + 12 ta raqam.";
  }

  return errors;
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { webApp, user, isTelegram } = useTelegram();
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const cartPayload = useMemo(
    () =>
      items.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        unit: product.unit,
        price: product.price,
        quantity,
        subtotal: product.price * quantity
      })),
    [items]
  );

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (items.length === 0) {
      setSubmitError("Savat bo'sh. Avval mahsulot tanlang.");
      return;
    }

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const orderData = {
      type: "vegukgangs_order",
      shop: "VegukGangs",
      createdAt: new Date().toISOString(),
      telegramUser: user,
      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.replaceAll("-", "").trim(),
        address: {
          postalCode: form.postalCode.trim(),
          roadAddress: form.roadAddress.trim(),
          detailAddress: form.detailAddress.trim()
        },
        pccc: form.pccc.trim().toUpperCase()
      },
      cart: cartPayload,
      totalPrice: total,
      currency: "KRW"
    };

    try {
      const serialized = JSON.stringify(orderData);

      if (webApp) {
        webApp.sendData(serialized);
        clearCart();
        webApp.close();
        return;
      }

      console.info("Telegram WebApp unavailable. Order preview:", orderData);
      setSubmitted(true);
      clearCart();
    } catch {
      setSubmitError("Buyurtmani Telegramga yuborishda xatolik yuz berdi. Qayta urinib ko'ring.");
    }
  }

  if (submitted) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-8">
        <section className="rounded-lg border border-amber-100/10 bg-card p-6 text-center">
          <CheckCircle2 className="mx-auto mb-3 text-amber-100" size={38} />
          <h1 className="text-xl font-extrabold">Buyurtma tayyorlandi</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Telegram ichida ochilganda buyurtma chatga yuboriladi. Lokal sinov uchun payload konsolga chiqarildi.
          </p>
          <Button asChild className="mt-5">
            <Link href="/">Katalogga qaytish</Link>
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-28 pt-5">
      <div className="mb-5">
        <p className="text-sm text-muted-foreground">Yetkazib berish ma&apos;lumotlari</p>
        <h1 className="text-2xl font-extrabold text-foreground">Checkout</h1>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Full Name" error={errors.fullName}>
          <Input value={form.fullName} onChange={(event) => updateField("fullName", event.target.value)} placeholder="ID kartadagi ism familiya" autoComplete="name" />
        </Field>

        <Field label="Korean Mobile Phone Number" error={errors.phone}>
          <Input value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="01012345678" inputMode="tel" autoComplete="tel" />
        </Field>

        <div className="grid grid-cols-[110px_1fr] gap-3">
          <Field label="우편번호" error={errors.postalCode}>
            <Input value={form.postalCode} onChange={(event) => updateField("postalCode", event.target.value)} placeholder="04524" inputMode="numeric" maxLength={5} />
          </Field>
          <Field label="도로명주소" error={errors.roadAddress}>
            <Input value={form.roadAddress} onChange={(event) => updateField("roadAddress", event.target.value)} placeholder="서울특별시 중구 세종대로..." autoComplete="street-address" />
          </Field>
        </div>

        <Field label="Detailed Address" error={errors.detailAddress}>
          <Input value={form.detailAddress} onChange={(event) => updateField("detailAddress", event.target.value)} placeholder="Apartment, room, entrance code" />
        </Field>

        <Field label="PCCC / 개인통관고유부호" error={errors.pccc}>
          <Input value={form.pccc} onChange={(event) => updateField("pccc", event.target.value.toUpperCase())} placeholder="P123456789012" autoCapitalize="characters" />
        </Field>

        <section className="rounded-lg border border-amber-100/10 bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">To&apos;lov summasi</span>
            <span className="text-xl font-extrabold text-amber-100">{formatKRW(total)}</span>
          </div>
          {!isTelegram ? (
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Lokal browserda Telegram SDK topilmadi. Telegram ichida tugma buyurtmani chatga yuboradi.
            </p>
          ) : null}
        </section>

        {submitError ? <p className="rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-100">{submitError}</p> : null}

        <Button className="h-12 w-full text-base" type="submit">
          <Send size={18} />
          Submit Order
        </Button>
      </form>
    </main>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-red-100">{error}</p> : null}
    </div>
  );
}
