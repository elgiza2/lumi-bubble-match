import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { haptic } from "@/lib/telegram";
import { gameRewardFor } from "@/lib/mining";

const W = 360, H = 480, GAP = 150, PIPE_W = 56, GRAVITY = 0.42, FLAP = -7.2, SPEED = 2.4;

/** Flappy-style flight: tap to fly through the glass gates. */
export function LumiFlight({ onFinish }: { onFinish?: (score: number) => void }) {
  const finish = useRef(onFinish);
  finish.current = onFinish;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"idle" | "play" | "over">("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const game = useRef({ y: H / 2, v: 0, pipes: [] as { x: number; top: number; passed: boolean }[], score: 0, t: 0 });

  useEffect(() => setBest(Number(localStorage.getItem("lumi-flight-best") ?? 0)), []);

  const flap = () => {
    if (status !== "play") {
      game.current = { y: H / 2, v: FLAP, pipes: [], score: 0, t: 0 };
      setScore(0); setStatus("play"); return;
    }
    haptic("light");
    game.current.v = FLAP;
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const draw = () => {
      const g = game.current;
      if (status === "play") {
        g.t++;
        g.v += GRAVITY; g.y += g.v;
        if (g.t % 92 === 1) g.pipes.push({ x: W, top: 60 + Math.random() * (H - GAP - 120), passed: false });
        g.pipes.forEach((p) => (p.x -= SPEED));
        g.pipes = g.pipes.filter((p) => p.x > -PIPE_W);
        for (const p of g.pipes) {
          if (!p.passed && p.x + PIPE_W < 80) { p.passed = true; g.score++; setScore(g.score); }
          const hitX = 80 + 14 > p.x && 80 - 14 < p.x + PIPE_W;
          if (hitX && (g.y - 14 < p.top || g.y + 14 > p.top + GAP)) g.y = H + 99;
        }
        if (g.y > H - 14 || g.y < 0) {
          setStatus("over"); haptic("heavy"); finish.current?.(g.score);
          setBest((b) => { if (g.score > b) { localStorage.setItem("lumi-flight-best", String(g.score)); return g.score; } return b; });
        }
      }
      ctx.clearRect(0, 0, W, H);
      for (const p of g.pipes) {
        const grad = ctx.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
        grad.addColorStop(0, "rgba(61,129,227,0.55)"); grad.addColorStop(1, "rgba(0,210,255,0.35)");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath(); ctx.roundRect(p.x, -20, PIPE_W, p.top + 20, 14); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(p.x, p.top + GAP, PIPE_W, H, 14); ctx.fill(); ctx.stroke();
      }
      const orb = ctx.createRadialGradient(76, g.y - 4, 2, 80, g.y, 16);
      orb.addColorStop(0, "#ffffff"); orb.addColorStop(0.45, "#A4F4FD"); orb.addColorStop(1, "#00d2ff");
      ctx.shadowColor = "#00d2ff"; ctx.shadowBlur = 20;
      ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(80, Math.min(g.y, H), 14, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  return (
    <section className="stone-surface p-5" data-enter>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Lumi Flight</h2>
        <div className="flex gap-4 text-sm tabular-nums">
          <span><span className="text-muted-foreground">Score </span><b>{score}</b></span>
          <span><span className="text-muted-foreground">Best </span><b>{best}</b></span>
        </div>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[1.4rem] bg-black/30">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          aria-label="Lumi Flight game"
          className="block aspect-[3/4] w-full touch-none select-none"
          onPointerDown={flap}
        />
        {status !== "play" && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              {status === "over" && <p className="mb-2 text-2xl font-bold">Score {score}</p>}
              {status === "over" && score > 0 && <p className="mb-3 text-sm font-semibold text-success">+{gameRewardFor("flight", score)} LUMI</p>}
              <Button className="pointer-events-auto rounded-full bg-white px-6 text-black hover:bg-white/90" onClick={flap}>
                {status === "over" ? "Fly again" : "Tap to fly"}
              </Button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Tap to rise · pass through the gates</p>
    </section>
  );
}
