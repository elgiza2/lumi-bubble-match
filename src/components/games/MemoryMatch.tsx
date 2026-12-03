import { useEffect, useState } from "react";
import { Cloud, Moon, Snowflake, Star, Sun, Zap, Heart, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { haptic } from "@/lib/telegram";

const ICONS = [Sun, Moon, Star, Cloud, Zap, Heart, Leaf, Snowflake];
const shuffled = () => [...ICONS.keys(), ...ICONS.keys()].sort(() => Math.random() - 0.5);

/** Flip cards two at a time and find all eight pairs in as few moves as possible. */
export function MemoryMatch() {
  const [deck, setDeck] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(0);
  const won = deck.length > 0 && found.length === ICONS.length;

  useEffect(() => { setDeck(shuffled()); setBest(Number(localStorage.getItem("lumi-memory-best") ?? 0)); }, []);

  useEffect(() => {
    if (!won) return;
    if (!best || moves < best) { setBest(moves); localStorage.setItem("lumi-memory-best", String(moves)); }
  }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(deck[i]!)) return;
    haptic("light");
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next as [number, number];
      if (deck[a] === deck[b]) { setFound((f) => [...f, deck[a]!]); setOpen([]); }
      else setTimeout(() => setOpen([]), 700);
    }
  };
  const reset = () => { setDeck(shuffled()); setOpen([]); setFound([]); setMoves(0); };

  return (
    <section className="stone-surface p-5" data-enter>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold">Memory Match</h2>
          <p className="text-sm text-muted-foreground">Find all 8 pairs in the fewest moves.</p>
        </div>
        <div className="shrink-0 text-right text-sm tabular-nums">
          <p className="font-bold">{moves} moves</p>
          <p className="text-muted-foreground">Best {best || "—"}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {deck.map((v, i) => {
          const Icon = ICONS[v]!;
          const shown = open.includes(i) || found.includes(v);
          return (
            <button
              key={i}
              aria-label={shown ? "Card shown" : "Hidden card"}
              onClick={() => flip(i)}
              className={`grid aspect-square place-items-center rounded-2xl border border-border transition-all duration-300 active:scale-95 ${shown ? "bg-popover text-primary" : "bg-peach-gradient text-primary-foreground"} ${found.includes(v) ? "opacity-60" : ""}`}
            >
              {shown ? <Icon className="h-7 w-7" /> : <span className="text-lg font-bold opacity-70">L</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm font-medium">{won ? `Solved in ${moves} moves!` : `${found.length} / ${ICONS.length} pairs`}</p>
        <Button variant="secondary" onClick={reset} className="rounded-full">New game</Button>
      </div>
    </section>
  );
}
