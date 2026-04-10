import { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type ShinyTextProps = {
  text: string;
  speed?: number;
  color?: string;
  shineColor?: string;
  spread?: number;
  yoyo?: boolean;
  pauseOnHover?: boolean;
  className?: string;
};

export default function ShinyText({
  text,
  speed = 2,
  color = "#888888",
  shineColor = "#ffffff",
  spread = 120,
  yoyo = false,
  pauseOnHover = false,
  className,
}: ShinyTextProps) {
  const style = {
    "--shiny-base-color": color,
    "--shiny-highlight-color": shineColor,
    "--shiny-duration": `${Math.max(speed, 0.1)}s`,
    "--shiny-spread": `${Math.max(spread, 20)}%`,
  } as CSSProperties;

  return (
    <span
      style={style}
      className={cn(
        "shiny-text",
        yoyo && "shiny-text-yoyo",
        pauseOnHover && "shiny-text-pause-on-hover",
        className
      )}
    >
      {text}
    </span>
  );
}
