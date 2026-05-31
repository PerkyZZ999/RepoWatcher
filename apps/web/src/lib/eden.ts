import { edenTreaty } from "@elysiajs/eden";
import type { App } from "@repowatcher/api";

const getApiUrl = () => {
  if (typeof window !== "undefined") {
    // In production or via the Vite dev server proxy, we communicate using relative path / origin.
    return window.location.origin;
  }
  return "http://localhost:3000";
};

export const api = edenTreaty<App>(getApiUrl());
