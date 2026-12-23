"use client";

import { useEffect, useState } from "react";
import { ALIASES, DEFAULT_CHOICE, MODELS } from "../../../backend/ai/providers/models";

const STORE = "soki_ai_model";

export function useModel() {
  const [model, setModel] = useState(DEFAULT_CHOICE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      const saved = ALIASES[raw] ?? raw;
      if (MODELS.some((m) => m.id === saved && !m.soon)) setModel(saved);
    } catch {}
  }, []);

  const choose = (id) => {
    setModel(id);
    try {
      localStorage.setItem(STORE, id);
    } catch {}
  };

  return [model, choose];
}
