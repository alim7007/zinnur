"use client";

import { useEffect, useMemo, useState } from "react";
import gsap from "gsap";
import { ShoppingBag, Droplets, Truck, Repeat } from "lucide-react";
import type { Language, TranslationKey } from "@/lib/translations";
import { translations } from "@/lib/translations";
import Preloader from "@/components/Preloader";
import WaterJug from "@/components/WaterJug";
import Game from "@/components/Game";
import CartDrawer from "@/components/CartDrawer";

type Product = { id: string; name: TranslationKey; price: number };

const products: Product[] = [
  { id: "first", name: "firstTitle", price: 65 },
  { id: "refill", name: "refillTitle", price: 17 },
];

const stats: [string, TranslationKey][] = [
  ["7.4", "statPh"],
  ["19 PPM", "statPpm"],
  ["100%", "statMin"],
  ["9×", "statFilter"],
];

const phones = ["+992 941 7070 07", "+992 942 7070 07", "+992 943 7070 07"];

function Phones() {
  return (
    <div className="phones">
      {phones.map((p) => (
        <a key={p} href={`tel:${p.replace(/\s/g, "")}`}>
          {p}
        </a>
      ))}
    </div>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Language>("tg");
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const t = (key: TranslationKey): string => translations[lang][key];

  const items = useMemo(
    () =>
      products
        .filter((p) => cart[p.id])
        .map((p) => ({ ...p, qty: cart[p.id] })),
    [cart],
  );
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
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
          <h1 className="hero-brand">{t("heroEyebrow")}</h1>
          <h2 className="hero-sub">{t("heroTitle")}</h2>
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
          <Phones />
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
      </section>

      <section className="products-section section" id="products">
        <div className="section-heading reveal">
          <span className="eyebrow">ZINNUR</span>
          <h2>{t("orderTitle")}</h2>
          <p>{t("orderText")}</p>
        </div>
        <div className="order-grid">
          {products.map((p, i) => (
            <article
              className={`order-card reveal ${i === 1 ? "refill" : ""}`}
              key={p.id}
            >
              <span className="step-badge">{i + 1}</span>
              <div className="bottles">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/single.png"
                  alt={t(p.name)}
                  style={{ height: 180 }}
                />
              </div>
              <h3>{t(p.name)}</h3>
              <p>{t(i === 0 ? "firstDesc" : "refillDesc")}</p>
              <strong className="big-price">
                {p.price} {cur}
              </strong>
              <small className="per">{t("perBottle")}</small>
              <button
                className="button primary full"
                onClick={() => addProduct(p.id)}
              >
                {t("add")}
              </button>
            </article>
          ))}
        </div>
        <p className="free-line">✓ {t("freeDelivery")}</p>
      </section>

      <section className="journey-section section" id="about">
        <div className="section-heading reveal">
          <span className="eyebrow">ZINNUR</span>
          <h2>{t("howTitle")}</h2>
          <p>{t("howText")}</p>
        </div>
        <div className="journey-grid">
          <article className="reveal">
            <div className="journey-icon">
              <Droplets />
            </div>
            <h3>{t("how1")}</h3>
            <p>{t("how1Text")}</p>
          </article>
          <article className="reveal">
            <div className="journey-icon">
              <Truck />
            </div>
            <h3>{t("how2")}</h3>
            <p>{t("how2Text")}</p>
          </article>
          <article className="reveal">
            <div className="journey-icon">
              <Repeat />
            </div>
            <h3>{t("how3")}</h3>
            <p>{t("how3Text")}</p>
          </article>
        </div>
        <div className="about-contacts reveal">
          <h3>{t("contactsTitle")}</h3>
          <Phones />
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
        <Phones />
        <small>
          © {new Date().getFullYear()} ZINNUR. {t("rights")}
        </small>
      </footer>

      {cartOpen && (
        <CartDrawer
          t={t}
          items={items}
          total={total}
          onQty={changeQty}
          onClose={() => setCartOpen(false)}
        />
      )}
    </main>
  );
}
