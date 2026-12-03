import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { haptic } from "@/lib/telegram";

type Bubble = { id: number; x: number; y: number; size: number; hue: number };
const DURATION = 20;

/** Tap the floating bubbles before the 20-second timer runs out. */
export function BubblePop() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(0);
  const [best, setBest] = useState(0);
  const nextId = useRef(0);
  const playing = left > 0;

  useEffect(() => setBest(Number(localStorage.getItem("lumi-bubble-best") ?? 0)), []);

  useEffect(() => {
    if (!playing) return;
    const tick = setInterval(() => setLeft((s) => s - 1), 1000);
    const spawn = setInterval(() => {
      setBubbles((list) => [
        ...list.slice(-7),
        { id: nextId.current++, x: 8 + Math.random() * 76, y: 8 + Math.random() * 72, size: 44 + Math.random() * 26, hue: [256, 285, 200][Math.floor(Math.random() * 3)]! },
      ]);
    }, 520);
    return () => { clearInterval(tick); clearInterval(spawn); };
  }, [playing]);

  useEffect(() => {
    if (left !== 0 || score === 0) return;
    setBubbles([]);
    if (score > best) { setBest(score); localStorage.setItem("lumi-bubble-best", String(score)); }
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setScore(0); setBubbles([]); setLeft(DURATION); };
  const pop = (id: number) => { haptic("light"); setScore((s) => s + 1); setBubbles((list) => list.filter((b) => b.id !== id)); };

  return (
    <section className="stone-surface p-5" data-enter>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold">Bubble Pop</h2>
          <p className="text-sm text-muted-foreground">Pop as many bubbles as you can in {DURATION}s.</p>
        </div>
        <div className="shrink-0 text-right text-sm tabular-nums">
          <p className="font-bold">{score} pts</p>
          <p className="text-muted-foreground">Best {best}</p>
        </div>
      </div>
      <div className="relative mt-4 h-72 overflow-hidden rounded-[1.4rem] border border-border bg-background/50">
        {bubbles.map((b) => (
          <button
            key={b.id}
            aria-label="Pop bubble"
            onClick={() => pop(b.id)}
            className="absolute animate-in zoom-in-50 fade-in rounded-full duration-300 active:scale-90"
            style={{
              left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size,
              background: `radial-gradient(circle at 30% 30%, oklch(1 0 0 / 0.9), oklch(0.75 0.14 ${b.hue} / 0.75) 55%, oklch(0.6 0.18 ${b.hue} / 0.85))`,
              boxShadow: `0 8px 20px -8px oklch(0.6 0.18 ${b.hue} / 0.6)`,
            }}
          />
        ))}
        {!playing && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              {score > 0 && <p className="mb-3 text-lg font-bold">You scored {score}!</p>}
              <Button onClick={start} className="rounded-full bg-peach-gradient px-8">{score > 0 ? "Play again" : "Start"}</Button>
            </div>
          </div>
        )}
        {playing && <span className="absolute right-3 top-3 rounded-full bg-popover px-3 py-1 text-sm font-bold tabular-nums">{left}s</span>}
      </div>
    </section>
  );
}
