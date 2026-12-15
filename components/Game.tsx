"use client";
import { useEffect, useRef, useState } from "react";
import type { TranslationKey } from "@/lib/translations";

const W = 640,
  H = 400;
type Item = { x: number; y: number; v: number; bad: boolean };

export default function Game({ t }: { t: (k: TranslationKey) => string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);
  const gx = useRef(W / 2);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      gx.current = Math.max(
        40,
        Math.min(W - 40, ((e.clientX - r.left) / r.width) * W),
      );
    };
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerdown", move);

    let items: Item[] = [];
    let sc = 0,
      lv = 3,
      spawn = 0,
      raf = 0,
      last = performance.now();

    function draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0a70c9");
      g.addColorStop(1, "#052d69");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (const it of items) {
        ctx.beginPath();
        if (it.bad) {
          ctx.fillStyle = "#6b5b45";
          ctx.arc(it.x, it.y, 11, 0, 7);
        } else {
          ctx.fillStyle = "#7fe3ff";
          ctx.arc(it.x, it.y, 9, 0, 7);
        }
        ctx.fill();
      }
      const x = gx.current,
        top = H - 70,
        bottom = H - 8;
      const level = ((sc % 10) / 10) * (bottom - top);
      ctx.beginPath();
      ctx.moveTo(x - 40, top);
      ctx.lineTo(x + 40, top);
      ctx.lineTo(x + 30, bottom);
      ctx.lineTo(x - 30, bottom);
      ctx.closePath();
      ctx.fillStyle = "#ffffff30";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#42c8f4";
      ctx.fillRect(x - 40, bottom - level, 80, level);
      ctx.restore();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spawn -= dt;
      if (spawn <= 0) {
        items.push({
          x: 20 + Math.random() * (W - 40),
          y: -10,
          v: 140 + sc * 4 + Math.random() * 80,
          bad: Math.random() < 0.28,
        });
        spawn = Math.max(0.35, 0.9 - sc * 0.01);
      }
      const x = gx.current;
      items = items.filter((it) => {
        it.y += it.v * dt;
        if (it.y > H - 70 && it.y < H - 40 && Math.abs(it.x - x) < 44) {
          if (it.bad) lv--;
          else sc++;
          setScore(sc);
          setLives(lv);
          return false;
        }
        return it.y < H + 20;
      });
      draw();
      if (lv <= 0) {
        setBest((b) => Math.max(b, sc));
        setPlaying(false);
        setOver(true);
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    if (playing) {
      sc = 0;
      lv = 3;
      setScore(0);
      setLives(3);
      setOver(false);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", move);
    };
  }, [playing]);

  return (
    <div className="game-panel">
      <div className="game-hud">
        <span>
          {t("score")}: {score}
        </span>
        <span>
          {t("lives")}: {"♥".repeat(Math.max(0, lives))}
        </span>
        <span>
          {t("best")}: {best}
        </span>
      </div>
      <canvas ref={ref} width={W} height={H} />
      {!playing && (
        <div className="game-overlay">
          {over && <b>{t("gameOver")}</b>}
          <button className="button primary" onClick={() => setPlaying(true)}>
            {t("play")}
          </button>
        </div>
      )}
    </div>
  );
}
