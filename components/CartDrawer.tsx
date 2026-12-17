"use client";
import { X, Plus, Minus } from "lucide-react";
import type { TranslationKey } from "@/lib/translations";

export type CartItem = {
  id: string;
  name: TranslationKey;
  price: number;
  qty: number;
};

const WHATSAPP = "992941707007";

type Props = {
  t: (k: TranslationKey) => string;
  items: CartItem[];
  total: number;
  onQty: (id: string, delta: number) => void;
  onClose: () => void;
};

export default function CartDrawer({ t, items, total, onQty, onClose }: Props) {
  const cur = t("currency");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const address = String(data.get("address") || "");
    const phone = String(data.get("phone") || "");

    const lines = items.map(
      (it) => `• ${t(it.name)} × ${it.qty} = ${it.price * it.qty} ${cur}`,
    );
    const text = [
      "Новый заказ ZINNUR",
      "",
      ...lines,
      "",
      `Итого: ${total} ${cur}`,
      `Адрес: ${address}`,
      `Телефон: ${phone}`,
    ].join("\n");

    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`,
      "_blank",
    );
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2>{t("cartTitle")}</h2>
          <button onClick={onClose} aria-label="close">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="empty-cart">{t("emptyCart")}</p>
        ) : (
          items.map((it) => (
            <div className="cart-line" key={it.id}>
              <div className="cart-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/single.png" alt="" />
              </div>
              <div className="cart-line-info">
                <b>{t(it.name)}</b>
                <small>
                  {it.price} {cur}
                </small>
                <div className="quantity">
                  <button onClick={() => onQty(it.id, -1)}>
                    <Minus size={14} />
                  </button>
                  <span>{it.qty}</span>
                  <button onClick={() => onQty(it.id, 1)}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}

        <div className="totals">
          <p>
            <span>{t("deliveryFee")}</span>
            <b>{t("free")}</b>
          </p>
          <p className="grand-total">
            <span>{t("total")}</span>
            <b>
              {total} {cur}
            </b>
          </p>
        </div>

        <form className="checkout-form" onSubmit={submit}>
          <h3>{t("checkout")}</h3>
          <label>
            {t("address")}
            <input
              name="address"
              required
              placeholder={t("addressPlaceholder")}
            />
          </label>
          <label>
            {t("phone")}
            <input name="phone" required placeholder={t("phonePlaceholder")} />
          </label>
          <button
            className="button primary full"
            type="submit"
            disabled={items.length === 0}
          >
            {t("placeOrder")}
          </button>
        </form>
      </aside>
    </div>
  );
}
