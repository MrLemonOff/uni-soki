import { Fragment } from "react";
import Tex from "./Tex";
import styles from "./Courses.module.css";

const INLINE = /(\$\$[^$]+\$\$|\$[^$]+\$|`[^`]+`|\*\*(?:\$[^$]+\$|[^*$]|\*(?!\*))+\*\*|\^\{[^}]*\}|_\{[^}]*\})/g;

export function Inline({ text, display = false }) {
  const parts = String(text).split(INLINE);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.length > 4 && p.startsWith("$$") && p.endsWith("$$")) return <Tex key={i} src={p.slice(2, -2)} display />;
    if (p.length > 2 && p.startsWith("$") && p.endsWith("$")) return <Tex key={i} src={p.slice(1, -1)} display={display} />;
    if (p.length > 2 && p.startsWith("`") && p.endsWith("`"))
      return (
        <code key={i} className={styles.inlineCode} dir="ltr">
          {p.slice(1, -1)}
        </code>
      );
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}><Inline text={p.slice(2, -2)} display={display} /></strong>;
    if (p.startsWith("^{")) return <sup key={i}>{p.slice(2, -1)}</sup>;
    if (p.startsWith("_{")) return <sub key={i}>{p.slice(2, -1)}</sub>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}
