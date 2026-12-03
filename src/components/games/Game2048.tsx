import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addTile, canMove, move, newBoard, type Board, type Dir } from "@/lib/game2048";
import { haptic } from "@/lib/telegram";
import { gameRewardFor } from "@/lib/mining";

const tone = (v: number) => {
  if (!v) return "bg-white/[0.04]";
  const step = Math.min(10, Math.log2(v));
  return step < 3 ? "bg-white/10 text-white" : step < 6 ? "bg-primary/60 text-white" : "bg-peach-gradient text-white shadow-peach";
};

/** Classic 2048: swipe or use arrow keys to merge tiles. */
export function Game2048({ onFinish }: { onFinish?: (score: number) => void }) {
  const [board, setBoard] = useState<Board>(() => Array(16).fill(0));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const over = board.some(Boolean) && !canMove(board);

  useEffect(() => { setBoard(newBoard()); setBest(Number(localStorage.getItem("lumi-2048-best") ?? 0)); }, []);

  const go = useCallback((dir: Dir) => {
    setBoard((b) => {
      const r = move(b, dir);
      if (!r.moved) return b;
      haptic("light");
      setScore((s) => {
        const n = s + r.gained;
        setBest((bb) => { if (n > bb) { localStorage.setItem("lumi-2048-best", String(n)); return n; } return bb; });
        return n;
      });
      return addTile(r.board);
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
      const d = map[e.key];
      if (d) { e.preventDefault(); go(d); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const paid = useRef(false);
  useEffect(() => {
    if (over && !paid.current) { paid.current = true; onFinish?.(score); }
  }, [over, score, onFinish]);

  const restart = () => { paid.current = false; setBoard(newBoard()); setScore(0); };

  return (
    <section className="stone-surface p-5" data-enter>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">2048</h2>
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <span><span className="text-muted-foreground">Score </span><b>{score}</b></span>
          <span><span className="text-muted-foreground">Best </span><b>{best}</b></span>
          <Button size="icon" variant="ghost" className="rounded-full" aria-label="Restart 2048" onClick={restart}><RotateCcw className="h-4 w-4" /></Button>
        </div>
      </div>
      <div
        className="relative mt-4 grid touch-none select-none grid-cols-4 gap-2 rounded-[1.4rem] bg-black/30 p-2"
        onTouchStart={(e) => { const t = e.touches[0]!; touch.current = { x: t.clientX, y: t.clientY }; }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const t = e.changedTouches[0]!;
          const dx = t.clientX - touch.current.x, dy = t.clientY - touch.current.y;
          touch.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        }}
      >
        {board.map((v, i) => (
          <div key={i} data-testid="tile" className={`grid aspect-square place-items-center rounded-xl text-xl font-bold tabular-nums transition-colors duration-150 ${tone(v)}`}>
            {v || ""}
          </div>
        ))}
        {over && (
          <div className="absolute inset-0 grid place-items-center rounded-[1.4rem] bg-black/60 backdrop-blur-sm">
            <div className="text-center">
              <p className="text-2xl font-bold">Game over</p>
              {score > 0 && <p className="mt-1 text-sm font-semibold text-success">+{gameRewardFor("g2048", score)} LUMI</p>}
              <Button className="mt-3 rounded-full bg-white px-6 text-black hover:bg-white/90" onClick={restart}>Play again</Button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Swipe or use arrow keys</p>
    </section>
  );
}
