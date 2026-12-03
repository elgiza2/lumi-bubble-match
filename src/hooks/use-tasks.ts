import { useCallback, useEffect, useState } from "react";
import { TASKS, type GramTask } from "@/lib/tasks";

const KEY = "lumi-admin-tasks-v1";

const read = (): GramTask[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as GramTask[];
  } catch {
    /* ignore */
  }
  return TASKS;
};

/** Task list managed from the /101 admin page (saved on this device until the database is wired). */
export const useTasks = () => {
  const [tasks, setTasks] = useState<GramTask[]>(TASKS);
  useEffect(() => {
    setTasks(read());
    const sync = (e: StorageEvent) => { if (e.key === KEY) setTasks(read()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const save = useCallback((next: GramTask[]) => {
    setTasks(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);
  return { tasks, save };
};
