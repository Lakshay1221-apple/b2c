"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const TIKI_BG: Record<string, string> = {
  blue: "#2e86c1",
  yellow: "#f1c40f",
  red: "#c0392b",
  purple: "#7b1fa2",
  green: "#2e7d32",
  orange: "#e65100",
  brown: "#5d4037",
  pink: "#c2185b",
  grey: "#546e7a",
};

interface SecretObjectiveProps {
  colors: string[];
}

export default function SecretObjective({ colors }: SecretObjectiveProps) {
  const [revealed, setRevealed] = useState(false);

  if (colors.length === 0) return null;

  return (
    <div className="flex flex-col items-center" style={{ gap: "clamp(2px, 0.3vw, 4px)" }}>
      <span
        className="font-bold uppercase tracking-[0.15em]"
        style={{
          fontSize: "clamp(6px, 0.7vw, 8px)",
          color: "rgba(212,167,106,0.4)",
        }}
      >
        Secret
      </span>

      <motion.button
        onClick={() => setRevealed(!revealed)}
        whileHover={{ scale: 1.05 }}
        className="relative overflow-hidden"
        style={{
          padding: "clamp(4px, 0.5vw, 8px)",
          borderRadius: "clamp(4px, 0.5vw, 8px)",
          background: "linear-gradient(145deg, #3e2a1a, #2a1c10)",
          border: "1px solid rgba(92,61,36,0.4)",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.05)",
          cursor: "pointer",
        }}
      >
        {revealed ? (
          <motion.div
            initial={{ rotateY: 90 }}
            animate={{ rotateY: 0 }}
            className="flex gap-1.5"
          >
            {colors.map((color, idx) => (
              <div key={color} className="flex flex-col items-center" style={{ gap: "1px" }}>
                <span
                  className="font-bold"
                  style={{
                    fontSize: "clamp(6px, 0.7vw, 8px)",
                    color: "rgba(212,167,106,0.5)",
                  }}
                >
                  #{idx + 1}
                </span>
                <div
                  className="flex items-center justify-center rounded"
                  style={{
                    width: "clamp(20px, 2.5vw, 30px)",
                    height: "clamp(22px, 2.8vw, 34px)",
                    background: `linear-gradient(180deg, ${TIKI_BG[color] || "#666"}, ${TIKI_BG[color] || "#666"}cc)`,
                    boxShadow: "inset 0 1px 2px rgba(255,255,255,0.25), 0 2px 4px rgba(0,0,0,0.3)",
                    borderRadius: "3px",
                  }}
                />
                <span
                  className="capitalize font-bold"
                  style={{
                    fontSize: "clamp(5px, 0.6vw, 7px)",
                    color: "rgba(212,167,106,0.5)",
                  }}
                >
                  {color}
                </span>
              </div>
            ))}
          </motion.div>
        ) : (
          <div
            className="flex items-center justify-center"
            style={{
              width: "clamp(52px, 7vw, 80px)",
              height: "clamp(26px, 3.5vw, 40px)",
            }}
          >
            <span
              className="font-bold uppercase tracking-[0.1em]"
              style={{
                fontSize: "clamp(7px, 0.9vw, 10px)",
                color: "rgba(212,167,106,0.55)",
              }}
            >
              👁 Peek
            </span>
          </div>
        )}
      </motion.button>
    </div>
  );
}
