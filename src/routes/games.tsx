import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/gram/AppScreen";
import { BubblePop } from "@/components/games/BubblePop";
import { MemoryMatch } from "@/components/games/MemoryMatch";

export const Route = createFileRoute("/games")({
  head: () => ({
    meta: [
      { title: "Games — Lumi" },
      { name: "description", content: "Two quick, relaxing mini games inside Lumi." },
      { property: "og:title", content: "Games — Lumi" },
      { property: "og:description", content: "Two quick, relaxing mini games inside Lumi." },
    ],
  }),
  component: GamesPage,
});

function GamesPage() {
  return (
    <AppScreen>
      <header className="mb-5" data-enter>
        <h1 className="text-3xl font-bold">Games</h1>
        <p className="mt-1 text-sm text-muted-foreground">Take a break and beat your best score.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <BubblePop />
        <MemoryMatch />
      </div>
    </AppScreen>
  );
}
