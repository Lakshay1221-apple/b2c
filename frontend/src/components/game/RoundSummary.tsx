"use client";

import { motion } from "framer-motion";
import type { RoundScore } from "@/lib/gameStore";

const PAWN_HEX: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
  green: "#22c55e",
};

const TIKI_BG: Record<string, string> = {
  blue: "#2e86c1",
  yellow: "#f1c40f",
  red: "#c0392b",
  purple: "#7b1fa2",
  green: "#388e3c",
  orange: "#e65100",
  brown: "#5d4037",
  pink: "#c2185b",
  grey: "#546e7a",
};

interface RoundSummaryProps {
  scores: RoundScore[];
  onNextRound: () => void;
}

export default function RoundSummary({
  scores,
  onNextRound,
}: RoundSummaryProps) {
  const sorted = [...scores].sort((a, b) => b.pointsEarned - a.pointsEarned);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="mx-4 w-full max-w-lg overflow-hidden rounded-2xl border border-violet-300/25 bg-[linear-gradient(160deg,rgba(30,15,60,0.96),rgba(12,8,32,0.98))] shadow-[0_30px_80px_rgba(100,40,200,0.4)]"
      >
        {/* Header */}
        <div className="border-b border-violet-200/15 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 px-6 py-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-violet-300/60">
            Round Complete
          </p>
          <h2 className="mt-1 text-2xl font-black uppercase tracking-[0.06em] text-white">
            Scoring Summary
          </h2>
        </div>

        {/* Player scores */}
        <div className="space-y-3 p-5">
          {sorted.map((s, idx) => (
            <motion.div
              key={s.playerId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + idx * 0.1 }}
              className="rounded-xl border border-violet-200/12 bg-black/25 p-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-6 w-6 rounded-full"
                    style={{
                      backgroundColor: PAWN_HEX[s.pawnColor] || "#888",
                    }}
                  />
                  <span className="text-sm font-bold text-white">
                    {s.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-lime-300">
                    +{s.pointsEarned}
                  </span>
                  <span className="ml-2 text-xs text-white/40">
                    Total: {s.totalScore}
                  </span>
                </div>
              </div>

              {/* Secret objective breakdown */}
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[0.5rem] uppercase tracking-[0.15em] text-white/30">
                  Secret:
                </span>
                {s.breakdown.map((b) => (
                  <div
                    key={b.color}
                    className="flex items-center gap-1 rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5"
                  >
                    <div
                      className="h-3 w-3 rounded-sm"
                      style={{
                        backgroundColor: TIKI_BG[b.color] || "#666",
                      }}
                    />
                    <span className="text-[0.5rem] capitalize text-white/60">
                      {b.color}
                    </span>
                    <span
                      className={`text-[0.5rem] font-bold ${
                        b.points > 0 ? "text-lime-300" : "text-white/20"
                      }`}
                    >
                      {b.points > 0 ? `+${b.points}` : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action */}
        <div className="border-t border-violet-200/15 p-5">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNextRound}
            className="w-full rounded-xl bg-gradient-to-r from-lime-500 to-emerald-500 py-3 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_24px_rgba(34,197,94,0.4)]"
          >
            Next Round →
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
