"use client";
import { useState } from "react";
import { X, Plus, Minus } from "lucide-react";
import type { TranslationKey } from "@/lib/translations";

export const FREE_FROM = 100;
export type CartItem = {
  id: string;
  name: TranslationKey;
  count: number;
  price: number;
  qty: number;
};

type Props = {
  t: (k: TranslationKey) => string;
  items: CartItem[];
  pump: boolean;
  deposit: boolean;
  subtotal: number;
  delivery: number;
  total: number;
  onQty: (id: string, delta: number) => void;
  onClose: () => void;
};

export default function CartDrawer({
  t,
  items,
  pump,
  deposit,
  subtotal,
  delivery,
  total,
  onQty,
  onClose,
}: Props) {
  const [slot, setSlot] = useState<TranslationKey | "">("");
  const [submitted, setSubmitted] = useState(false);
  const cur = t("currency");
  const progress = Math.min(100, (subtotal / FREE_FROM) * 100);
  const slots: TranslationKey[] = ["morning", "afternoon", "evening"];

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2>{t("cartTitle")}</h2>
          <button onClick={onClose} aria-label="close">
            <X size={18} />
          </button>
        </div>

        <div className="free-bar">
          <p>
            {subtotal >= FREE_FROM
              ? t("freeDone")
              : `${t("freeLeft")} ${FREE_FROM - subtotal} ${cur}`}
          </p>
          <div className="bar">
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>

        {items.length === 0 ? (
          <p className="empty-cart">{t("emptyCart")}</p>
        ) : (
          items.map((it) => (
            <div className="cart-line" key={it.id}>
              <div className="cart-thumb">
                {Array.from({ length: Math.min(it.count, 4) }).map((_, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src="/images/single.png" alt="" />
                ))}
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
        {pump && (
          <p className="extra-line">
            <span>{t("pump")}</span>
            <b>85 {cur}</b>
          </p>
        )}
        {deposit && (
          <p className="extra-line">
            <span>{t("deposit")}</span>
            <b>30 {cur}</b>
          </p>
        )}

        <div className="totals">
          <p>
            <span>{t("subtotal")}</span>
            <b>
              {subtotal} {cur}
            </b>
          </p>
          <p>
            <span>{t("deliveryFee")}</span>
            <b>{delivery === 0 ? t("free") : `${delivery} ${cur}`}</b>
          </p>
          <p className="grand-total">
            <span>{t("total")}</span>
            <b>
              {total} {cur}
            </b>
          </p>
        </div>

        <form
          className="checkout-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          <h3>{t("checkout")}</h3>
          <label>
            {t("address")}
            <input required placeholder={t("addressPlaceholder")} />
          </label>
          <label>
            {t("phone")}
            <input required placeholder={t("phonePlaceholder")} />
          </label>
          <div className="slots-title">{t("time")}</div>
          <div className="slots">
            {slots.map((s) => (
              <button
                type="button"
                key={s}
                className={slot === s ? "active" : ""}
                onClick={() => setSlot(s)}
              >
                {t(s)}
              </button>
            ))}
          </div>
          <button
            className="button primary full"
            type="submit"
            disabled={items.length === 0 || !slot}
          >
            {t("placeOrder")}
          </button>
          {submitted && <p className="notice">{t("orderNotice")}</p>}
        </form>
      </aside>
    </div>
  );
}
