"use client";

import { createContext, useContext } from "react";
import { featureOfHref } from "../../backend/admin/features.js";
import { groupsFor } from "./routes";

const SiteContext = createContext({ off: [], providersOff: [], siteName: "Soki" });

export function SiteProvider({ value, children }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

export function useNavGroups(app) {
  const { off } = useSite();
  return groupsFor(app)
    .map((g) => ({ ...g, items: g.items.filter((i) => !off.includes(featureOfHref(i.href))) }))
    .filter((g) => g.items.length);
}
