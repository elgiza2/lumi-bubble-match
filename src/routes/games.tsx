import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/gram/AppScreen";
import { UserHeader } from "@/components/gram/UserHeader";
import { Game2048 } from "@/components/games/Game2048";
import { LumiFlight } from "@/components/games/LumiFlight";
import { useMining } from "@/hooks/use-mining";
import { GAME_DAILY_CAP, dayKey } from "@/lib/mining";

export const Route = createFileRoute("/games")({
  head: () => ({
    meta: [
      { title: "Games — Lumi" },
      { name: "description", content: "Play Lumi Flight and 2048 and earn LUMI from every score." },
      { property: "og:title", content: "Games — Lumi" },
      {
        property: "og:description",
        content: "Play Lumi Flight and 2048 and earn LUMI from every score.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GamesPage,
});

function GamesPage() {
  const { state, now, rewardGame, startGame } = useMining();
  const earned = now > 0 && state.gamesDay === dayKey(now) ? state.gamesEarnedToday : 0;
  return (
    <AppScreen>
      <UserHeader balance={state.coins} />
      <header className="mb-5" data-enter>
        <h1 className="text-3xl font-bold">Games</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Earn LUMI from every score · today {earned.toFixed(2)} / {GAME_DAILY_CAP} LUMI
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <LumiFlight
          onStart={() => startGame("flight")}
          onFinish={(score, proof) => rewardGame("flight", score, proof)}
        />
        <Game2048
          onStart={() => startGame("g2048")}
          onFinish={(score, proof) => rewardGame("g2048", score, proof)}
        />
      </div>
    </AppScreen>
  );
}
