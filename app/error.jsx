"use client";

import ErrorScreen from "@/frontend/features/not-found/ErrorScreen";

export default function RootError({ retry }) {
  return <ErrorScreen full onRetry={retry} />;
}
