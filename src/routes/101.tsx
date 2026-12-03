import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AppScreen } from "@/components/gram/AppScreen";
import { Button } from "@/components/ui/button";
import { useMining } from "@/hooks/use-mining";
import { useTasks } from "@/hooks/use-tasks";
import type { GramTask } from "@/lib/tasks";

export const Route = createFileRoute("/101")({
  head: () => ({
    meta: [
      { title: "Admin — Lumi" },
      { name: "description", content: "Lumi admin panel." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin — Lumi" },
      { property: "og:description", content: "Lumi admin panel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const empty: GramTask = { id: "", title: "", handle: "", url: "", kind: "channel" };

function AdminPage() {
  const { tasks, save } = useTasks();
  const { state } = useMining();
  const [draft, setDraft] = useState<GramTask | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = () => {
    if (!draft || !draft.title.trim() || !/^https?:\/\//.test(draft.url.trim())) return;
    const clean = { ...draft, title: draft.title.trim(), handle: draft.handle.trim(), url: draft.url.trim() };
    if (editingId) save(tasks.map((t) => (t.id === editingId ? { ...clean, id: editingId } : t)));
    else save([...tasks, { ...clean, id: `task-${Date.now().toString(36)}` }]);
    setDraft(null);
    setEditingId(null);
  };

  const stats = [
    { label: "Tasks", value: tasks.length },
    { label: "Completed here", value: tasks.filter((t) => state.completedTasks.includes(t.id)).length },
    { label: "NFTs owned", value: state.serverPurchases.length },
    { label: "LUMI balance", value: state.coins.toFixed(2) },
    { label: "Game LUMI today", value: state.gamesEarnedToday.toFixed(2) },
    { label: "Ads watched", value: state.adsWatched },
  ];

  return (
    <AppScreen>
      <header className="mb-5 flex items-center justify-between gap-3" data-enter>
        <div>
          <h1 className="font-display text-3xl font-bold">Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tasks and statistics</p>
        </div>
        <Button className="rounded-full" onClick={() => { setDraft(empty); setEditingId(null); }}><Plus /> New task</Button>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3" data-enter>
        {stats.map((s) => (
          <div key={s.label} className="stone-surface p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      {draft && (
        <section className="stone-surface mb-5 space-y-3 p-4" data-enter>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{editingId ? "Edit task" : "New task"}</h2>
            <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setDraft(null)}><X /></Button>
          </div>
          <Field label="Title" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
          <Field label="Handle" value={draft.handle} onChange={(v) => setDraft({ ...draft, handle: v })} />
          <Field label="Link" value={draft.url} onChange={(v) => setDraft({ ...draft, url: v })} />
          <label className="block text-sm">
            <span className="text-muted-foreground">Type</span>
            <select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as GramTask["kind"] })} className="mt-1 h-11 w-full rounded-xl bg-secondary px-3 outline-hidden">
              <option value="channel">Channel</option>
              <option value="group">Group</option>
              <option value="app">App</option>
            </select>
          </label>
          <Button className="h-11 w-full rounded-xl" onClick={submit}>Save task</Button>
        </section>
      )}

      <ul className="space-y-2.5" data-enter>
        {tasks.map((t) => (
          <li key={t.id} className="stone-surface grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3.5">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold">{t.title}</p>
              <p className="truncate text-xs text-muted-foreground">{t.handle} · {t.kind}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button variant="ghost" size="icon" aria-label={`Edit ${t.title}`} onClick={() => { setDraft(t); setEditingId(t.id); }}><Pencil /></Button>
              <Button variant="ghost" size="icon" aria-label={`Delete ${t.title}`} onClick={() => save(tasks.filter((x) => x.id !== t.id))}><Trash2 className="text-destructive" /></Button>
            </div>
          </li>
        ))}
      </ul>
    </AppScreen>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="text-muted-foreground">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 h-11 w-full rounded-xl bg-secondary px-3 outline-hidden" />
    </label>
  );
}
