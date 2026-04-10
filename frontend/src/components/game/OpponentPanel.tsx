"use client";

import { motion } from "framer-motion";
import type { PlayerInfo } from "@/lib/gameStore";

const PAWN_HEX: Record<string, string> = {
  red: "#e53935",
  blue: "#1e88e5",
  yellow: "#fdd835",
  green: "#43a047",
};

interface OpponentPanelProps {
  opponents: PlayerInfo[];
  currentTurnIndex: number;
  players: PlayerInfo[];
  disconnectedPlayerId: string | null;
}

export default function OpponentPanel({
  opponents,
  currentTurnIndex,
  players,
  disconnectedPlayerId,
}: OpponentPanelProps) {
  const currentPlayerId = players[currentTurnIndex]?.id;

  return (
    <div className="flex flex-col" style={{ gap: "clamp(6px, 0.8vw, 10px)" }}>
      <span
        className="font-bold uppercase tracking-[0.18em]"
        style={{
          fontSize: "clamp(7px, 0.9vw, 10px)",
          color: "rgba(212,167,106,0.45)",
        }}
      >
        Opponents
      </span>

      {opponents.map((opponent) => {
        const isActive = opponent.id === currentPlayerId;
        const isDisconnected = opponent.id === disconnectedPlayerId;
        const pawnColor = PAWN_HEX[opponent.pawnColor || "red"];

        return (
          <motion.div
            key={opponent.id}
            animate={{
              opacity: isDisconnected ? 0.4 : 1,
            }}
            className="relative overflow-hidden rounded-lg"
            style={{
              padding: "clamp(6px, 0.8vw, 10px)",
              background: isActive
                ? "rgba(76,175,80,0.08)"
                : "rgba(62,42,26,0.5)",
              border: isActive
                ? "1px solid rgba(76,175,80,0.35)"
                : "1px solid rgba(92,61,36,0.35)",
              boxShadow: isActive
                ? "0 0 12px rgba(76,175,80,0.12)"
                : "none",
            }}
          >
            {/* Active turn pulse */}
            {isActive && !isDisconnected && (
              <motion.div
                animate={{ opacity: [0.04, 0.1, 0.04] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-lg"
                style={{ background: "rgba(76,175,80,0.1)" }}
              />
            )}

            {/* Disconnected overlay */}
            {isDisconnected && (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center rounded-lg"
                style={{ background: "rgba(0,0,0,0.3)" }}
              >
                <span
                  className="font-bold uppercase"
                  style={{
                    fontSize: "clamp(7px, 0.8vw, 9px)",
                    color: "#ef5350",
                    letterSpacing: "0.1em",
                  }}
                >
                  ⏳ Reconnecting...
                </span>
              </div>
            )}

            <div className="relative flex items-center gap-2">
              {/* Pawn marker */}
              <div
                className="flex-shrink-0 rounded-full"
                style={{
                  width: "clamp(18px, 2.4vw, 28px)",
                  height: "clamp(18px, 2.4vw, 28px)",
                  backgroundColor: pawnColor,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.3)",
                  filter: isDisconnected ? "grayscale(100%)" : "none",
                }}
              />

              <div className="min-w-0 flex-1">
                <p
                  className="truncate font-bold"
                  style={{
                    fontSize: "clamp(9px, 1.1vw, 13px)",
                    color: "rgba(245,240,230,0.9)",
                  }}
                >
                  {opponent.name}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span
                    style={{
                      fontSize: "clamp(7px, 0.8vw, 10px)",
                      color: "rgba(212,167,106,0.5)",
                    }}
                  >
                    Score: {opponent.score ?? 0}
                  </span>
                  <span
                    style={{
                      fontSize: "clamp(7px, 0.8vw, 10px)",
                      color: "rgba(212,167,106,0.3)",
                    }}
                  >
                    |
                  </span>
                  <span
                    style={{
                      fontSize: "clamp(7px, 0.8vw, 10px)",
                      color: "rgba(212,167,106,0.5)",
                    }}
                  >
                    Cards: {opponent.handCount ?? 0}
                  </span>
                </div>
              </div>

              {isActive && !isDisconnected && (
                <span
                  className="flex-shrink-0 font-bold"
                  style={{
                    fontSize: "clamp(8px, 1vw, 12px)",
                    color: "#a5d6a7",
                  }}
                >
                  ⚡
                </span>
              )}
            </div>

            {/* Card backs */}
            <div className="mt-1.5 flex gap-0.5">
              {Array.from({ length: opponent.handCount ?? 0 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-sm"
                  style={{
                    width: "clamp(8px, 1vw, 12px)",
                    height: "clamp(11px, 1.4vw, 17px)",
                    background: "linear-gradient(180deg, #5c3d24 0%, #3e2a1a 100%)",
                    border: "1px solid rgba(92,61,36,0.5)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                />
              ))}
            </div>
          </motion.div>
        );
      })}

      {opponents.length === 0 && (
        <p style={{ fontSize: "clamp(8px, 1vw, 11px)", color: "rgba(212,167,106,0.3)" }}>
          No opponents yet
        </p>
      )}
    </div>
  );
}
