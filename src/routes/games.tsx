import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/gram/AppScreen";
import { Game2048 } from "@/components/games/Game2048";
import { LumiFlight } from "@/components/games/LumiFlight";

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
        <p className="mt-1 text-sm text-muted-foreground">Two real games. Beat your best score.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <LumiFlight />
        <Game2048 />
      </div>
    </AppScreen>
  );
}
