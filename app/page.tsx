"use client";

import { useEffect, useMemo, useState } from "react";
import gsap from "gsap";
import { ShoppingBag, Mountain, Sparkles, Truck } from "lucide-react";
import type { Language, TranslationKey } from "@/lib/translations";
import { translations } from "@/lib/translations";
import Preloader from "@/components/Preloader";
import WaterJug from "@/components/WaterJug";
import Game from "@/components/Game";
import CartDrawer, { FREE_FROM } from "@/components/CartDrawer";

type Product = {
  id: string;
  name: TranslationKey;
  count: number;
  price: number;
};

const products: Product[] = [
  { id: "single", name: "single", count: 1, price: 35 },
  { id: "home", name: "homePack", count: 2, price: 65 },
  { id: "office", name: "officePack", count: 4, price: 120 },
];

const stats: [string, TranslationKey][] = [
  ["7.4", "statPh"],
  ["0 PPM", "statPpm"],
  ["100%", "statMin"],
  ["7×", "statFilter"],
];

export default function Home() {
  const [lang, setLang] = useState<Language>("tg");
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pump, setPump] = useState(false);
  const [deposit, setDeposit] = useState(false);
  const t = (key: TranslationKey): string => translations[lang][key];

  const items = useMemo(
    () =>
      products
        .filter((p) => cart[p.id])
        .map((p) => ({ ...p, qty: cart[p.id] })),
    [cart],
  );
  const subtotal =
    items.reduce((s, i) => s + i.price * i.qty, 0) +
    (pump ? 85 : 0) +
    (deposit ? 30 : 0);
  const delivery = subtotal === 0 || subtotal >= FREE_FROM ? 0 : 10;
  const total = subtotal + delivery;
  const count = items.reduce((s, i) => s + i.qty, 0);

  function addProduct(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
    setCartOpen(true);
  }
  function changeQty(id: string, delta: number) {
    setCart((c) => {
      const next = { ...c, [id]: Math.max(0, (c[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  // scroll reveal
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // hero entrance after preloader
  useEffect(() => {
    if (!loaded) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-copy > *", {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
      });
    });
    return () => ctx.revert();
  }, [loaded]);

  const cur = t("currency");

  return (
    <main>
      {!loaded && (
        <Preloader label={t("loading")} onDone={() => setLoaded(true)} />
      )}
      <WaterJug />

      <header className="site-header">
        <a className="logo" href="#home">
          ZINNUR<span>®</span>
        </a>
        <nav>
          <a href="#home">{t("navHome")}</a>
          <a href="#products">{t("navProducts")}</a>
          <a href="#about">{t("navAbout")}</a>
          <a href="#contact">{t("navContact")}</a>
        </nav>
        <div className="header-actions">
          <button
            className="lang-switch"
            onClick={() => setLang(lang === "tg" ? "ru" : "tg")}
            aria-label="Change language"
          >
            {lang === "tg" ? "РУС" : "ТҶ"}
          </button>
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label={t("cartTitle")}
          >
            <ShoppingBag size={18} /> <span>{count}</span>
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="eyebrow">{t("heroEyebrow")}</span>
          <h1>{t("heroTitle")}</h1>
          <p>{t("heroText")}</p>
          <div className="hero-actions">
            <a className="button primary" href="#products">
              {t("heroCta")}
            </a>
            <a className="button secondary" href="#about">
              {t("heroSecondary")}
            </a>
          </div>
          <span className="hero-badge">{t("badge")}</span>
        </div>
        <div className="hero-visual" />
      </section>

      <section className="stats-section">
        <h2 className="reveal">{t("statsTitle")}</h2>
        <div className="stats-grid">
          {stats.map(([value, key]) => (
            <article className="stat-card reveal" key={key}>
              <strong>{value}</strong>
              <span>{t(key)}</span>
            </article>
          ))}
        </div>
        <p className="price-note">{t("statsNote")}</p>
      </section>

      <section className="products-section section" id="products">
        <div className="section-heading reveal">
          <span className="eyebrow">ZINNUR</span>
          <h2>{t("productsTitle")}</h2>
          <p>{t("productsText")}</p>
        </div>
        <div className="product-grid">
          {products.map((p, i) => (
            <article
              className={`product-card reveal ${i === 1 ? "featured" : ""}`}
              key={p.id}
            >
              {i === 1 && <span className="popular-tag">{t("popular")}</span>}
              <div className="bottles">
                {Array.from({ length: p.count }).map((_, k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={k}
                    src="/images/single.png"
                    alt={t(p.name)}
                    style={{
                      height: p.count === 1 ? 200 : p.count === 2 ? 170 : 125,
                    }}
                  />
                ))}
              </div>
              <h3>{t(p.name)}</h3>
              <p>{p.count} × 20L</p>
              <strong className="price">
                {p.price} {cur}
              </strong>
              <button
                className="button primary full"
                onClick={() => addProduct(p.id)}
              >
                {t("select")}
              </button>
            </article>
          ))}
        </div>
        <p className="price-note">{t("currencyNote")}</p>
        <div className="addons reveal">
          <h3>{t("addOns")}</h3>
          <label>
            <input
              type="checkbox"
              checked={pump}
              onChange={(e) => setPump(e.target.checked)}
            />{" "}
            {t("pump")} <b>+85 {cur}</b>
          </label>
          <label>
            <input
              type="checkbox"
              checked={deposit}
              onChange={(e) => setDeposit(e.target.checked)}
            />{" "}
            {t("deposit")} <b>+30 {cur}</b>
          </label>
        </div>
      </section>

      <section className="journey-section section" id="about">
        <div className="section-heading reveal">
          <span className="eyebrow">ZINNUR</span>
          <h2>{t("journeyTitle")}</h2>
          <p>{t("journeyText")}</p>
        </div>
        <div className="journey-grid">
          <article className="reveal">
            <div className="journey-icon">
              <Mountain />
            </div>
            <h3>{t("source")}</h3>
            <p>{t("sourceText")}</p>
          </article>
          <article className="reveal">
            <div className="journey-icon">
              <Sparkles />
            </div>
            <h3>{t("purification")}</h3>
            <p>{t("purificationText")}</p>
          </article>
          <article className="reveal">
            <div className="journey-icon">
              <Truck />
            </div>
            <h3>{t("delivery")}</h3>
            <p>{t("deliveryText")}</p>
          </article>
        </div>
      </section>

      <section className="game-section section">
        <div className="reveal">
          <span className="eyebrow">ZINNUR FUN</span>
          <h2>{t("gameTitle")}</h2>
          <p>{t("gameText")}</p>
        </div>
        <Game t={t} />
      </section>

      <footer id="contact">
        <a className="logo" href="#home">
          ZINNUR<span>®</span>
        </a>
        <p>{t("footerText")}</p>
        <small>
          © {new Date().getFullYear()} ZINNUR. {t("rights")}
        </small>
      </footer>

      {cartOpen && (
        <CartDrawer
          t={t}
          items={items}
          pump={pump}
          deposit={deposit}
          subtotal={subtotal}
          delivery={delivery}
          total={total}
          onQty={changeQty}
          onClose={() => setCartOpen(false)}
        />
      )}
    </main>
  );
}
