"use client";

import ErrorScreen from "@/frontend/features/not-found/ErrorScreen";

export default function PageError({ retry }) {
  return <ErrorScreen onRetry={retry} />;
}
