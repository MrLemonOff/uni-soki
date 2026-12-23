"use client";

import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export default function Tex({ src, display = false }) {
  const html = useMemo(() => katex.renderToString(src, { displayMode: display, throwOnError: false, strict: "ignore", output: "htmlAndMathml" }), [src, display]);
  return <span dir="ltr" style={display ? { display: "block", overflowX: "auto", overflowY: "hidden", textAlign: "center", scrollbarWidth: "none" } : undefined} className={display ? "texDisplay" : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
