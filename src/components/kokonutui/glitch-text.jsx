
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import "./glitch-text.css";

export default function GlitchText({
  text,
  as: Tag = "span",
  className = "",
  trigger = "change",
  intensity = "medium",
  accent = "#FF1744",
}) {
  const [glitching, setGlitching] = useState(false);

  useEffect(() => {
    if (trigger !== "change") return;

    setGlitching(true);

    const timeout = window.setTimeout(() => {
      setGlitching(false);
    }, 650);

    return () => window.clearTimeout(timeout);
  }, [text, trigger]);

  return (
    <Tag
      className={cn(
        "gemnix-glitch",
        `glitch-${intensity}`,
        glitching && "is-glitching",
        className
      )}
      aria-label={text}
      aria-live="polite"
      style={{
        "--glitch-red": accent,
        "--glitch-blue": "#168BFF",
      }}
    >
      <span className="glitch-layer glitch-red" aria-hidden="true">
        {text}
      </span>

      <span className="glitch-layer glitch-blue" aria-hidden="true">
        {text}
      </span>

      <span className="glitch-main">
        {text}
      </span>
    </Tag>
  );
}
