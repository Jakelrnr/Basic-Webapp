import { useSyncExternalStore } from "react";

export interface Trace {
  id: number;
  time: string;
  method: string;
  url: string;
  reqHeaders: Record<string, string>;
  reqBody?: unknown;
  status?: number;
  resBody?: unknown;
  ms?: number;
  error?: string;
}

let traces: Trace[] = [];
const listeners = new Set<() => void>();
const emit = () => {
  traces = [...traces];
  listeners.forEach((l) => l());
};

export const addTrace = (t: Trace) => {
  traces.unshift(t);
  emit();
};

export const patchTrace = (t: Trace, p: Partial<Trace>) => {
  Object.assign(t, p);
  emit();
};

export const clearTraces = () => {
  traces = [];
  emit();
};

export const useTraces = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => traces
  );
