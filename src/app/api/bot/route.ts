import { NextRequest, NextResponse } from "next/server";

type TelegramUpdate = {
  message?: {
    text?: string;
    chat?: {
      id?: number;
    };
    web_app_data?: {
      data?: string;
    };
  };
};

type OrderItem = {
  name: string;
  unit: string;
  price: number;
  quantity: number;
  subtotal: number;
};

type OrderPayload = {
  type?: string;
  shop?: string;
  customer?: {
    fullName?: string;
    phone?: string;
    address?: {
      postalCode?: string;
      roadAddress?: string;
      detailAddress?: string;
    };
    pccc?: string;
  };
  cart?: OrderItem[];
  totalPrice?: number;
  currency?: string;
};

type SendMessageOptions = {
  replyMarkup?: {
    inline_keyboard: Array<
      Array<{
        text: string;
        web_app?: {
          url: string;
        };
        url?: string;
      }>
    >;
  };
};

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0
  }).format(value);
}

function getBaseUrl(request: NextRequest) {
  const explicitUrl = process.env.NEXT_PUBLIC_WEBAPP_URL || process.env.WEBAPP_URL;

  if (explicitUrl) {
    return explicitUrl.startsWith("http") ? explicitUrl : `https://${explicitUrl}`;
  }

  if (request.nextUrl.origin) {
    return request.nextUrl.origin;
  }

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

  return vercelUrl?.startsWith("http") ? vercelUrl : `https://${vercelUrl}`;
}

function buildStartMessage() {
  return [
    "<b>VegukGangs</b>",
    "",
    "Assalomu alaykum! Uzbek dorivor giyohlar va ziravorlar katalogini ochish uchun pastdagi tugmani bosing.",
    "",
    "Buyurtma Telegram ichida rasmiylashtiriladi, keyin to'lov chekini shu chatga yuborasiz."
  ].join("\n");
}

function buildReceipt(order: OrderPayload) {
  const customer = order.customer;
  const address = customer?.address;
  const items = Array.isArray(order.cart) ? order.cart : [];
  const itemLines = items
    .map(
      (item, index) =>
        `${index + 1}. ${escapeHtml(item.name)} (${escapeHtml(item.unit)}) x ${escapeHtml(item.quantity)} - ${escapeHtml(formatKRW(item.subtotal))}`
    )
    .join("\n");

  return [
    "<b>VegukGangs buyurtmangiz qabul qilindi</b>",
    "",
    `<b>Mijoz:</b> ${escapeHtml(customer?.fullName)}`,
    `<b>Telefon:</b> ${escapeHtml(customer?.phone)}`,
    `<b>Manzil:</b> ${escapeHtml(address?.postalCode)} ${escapeHtml(address?.roadAddress)} ${escapeHtml(address?.detailAddress)}`,
    `<b>PCCC:</b> ${escapeHtml(customer?.pccc)}`,
    "",
    "<b>Mahsulotlar:</b>",
    itemLines || "Mahsulotlar ko'rsatilmagan.",
    "",
    `<b>Jami:</b> ${escapeHtml(formatKRW(Number(order.totalPrice ?? 0)))}`,
    "",
    "Iltimos, to'lovni hisob raqamimizga o'tkazing:",
    "<b>Hana Bank 123-456789-01207</b>",
    "<b>Name: VegukGangs</b>",
    "To'lov chekini shu yerga yuboring."
  ].join("\n");
}

function isValidOrder(order: OrderPayload) {
  return (
    order.type === "vegukgangs_order" &&
    Boolean(order.customer?.fullName) &&
    Boolean(order.customer?.phone) &&
    Boolean(order.customer?.address?.postalCode) &&
    Boolean(order.customer?.address?.roadAddress) &&
    Boolean(order.customer?.pccc) &&
    Array.isArray(order.cart) &&
    order.cart.length > 0 &&
    typeof order.totalPrice === "number"
  );
}

async function sendTelegramMessage(chatId: number, text: string, options: SendMessageOptions = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(options.replyMarkup ? { reply_markup: options.replyMarkup } : {})
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram sendMessage failed: ${response.status} ${body}`);
  }
}

export async function POST(request: NextRequest) {
  try {
    const update = (await request.json()) as TelegramUpdate;
    const chatId = update.message?.chat?.id;
    const messageText = update.message?.text?.trim();
    const rawData = update.message?.web_app_data?.data;

    if (!chatId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (!rawData) {
      const appUrl = getBaseUrl(request);

      await sendTelegramMessage(chatId, buildStartMessage(), {
        replyMarkup: {
          inline_keyboard: [
            [
              {
                text: messageText === "/start" ? "VegukGangs katalogini ochish" : "Mini Appni ochish",
                web_app: {
                  url: appUrl
                }
              }
            ]
          ]
        }
      });

      return NextResponse.json({ ok: true, launched: true, appUrl });
    }

    let order: OrderPayload;

    try {
      order = JSON.parse(rawData) as OrderPayload;
    } catch {
      await sendTelegramMessage(chatId, "Buyurtma ma'lumotlarini o'qib bo'lmadi. Iltimos, qayta urinib ko'ring.");
      return NextResponse.json({ ok: false, error: "Invalid web_app_data JSON" }, { status: 400 });
    }

    if (!isValidOrder(order)) {
      await sendTelegramMessage(chatId, "Buyurtma to'liq emas. Iltimos, savat va checkout ma'lumotlarini tekshirib qayta yuboring.");
      return NextResponse.json({ ok: false, error: "Invalid order payload" }, { status: 400 });
    }

    await sendTelegramMessage(chatId, buildReceipt(order));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error", error);
    return NextResponse.json({ ok: false, error: "Webhook processing failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "VegukGangs Telegram bot webhook",
    expects: "POST updates from Telegram at /api/bot"
  });
}
