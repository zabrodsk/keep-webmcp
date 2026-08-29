import { useSyncExternalStore } from "react";
import type { KeepState } from "./types";
import { seed } from "./seed";
const KEY = "keep.v1";
let state: KeepState = load();
const listeners = new Set<() => void>();
function load() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : seed();
  } catch {
    return seed();
  }
}
export const store = {
  get: () => state,
  set: (next: KeepState | ((s: KeepState) => KeepState)) => {
    state = typeof next === "function" ? next(state) : next;
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((fn) => fn());
  },
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  reset: () => {
    state = seed();
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((fn) => fn());
  },
};
export const useKeep = () =>
  useSyncExternalStore(store.subscribe, store.get, store.get);
