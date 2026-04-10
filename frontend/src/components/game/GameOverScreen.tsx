"use client";

import { motion } from "framer-motion";
import type { GameOverData } from "@/lib/gameStore";

const PAWN_HEX: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
  green: "#22c55e",
};

interface GameOverScreenProps {
  data: GameOverData;
  onPlayAgain: () => void;
}

export default function GameOverScreen({
  data,
  onPlayAgain,
}: GameOverScreenProps) {
  const sorted = [...data.finalScores].sort((a, b) => b.score - a.score);
  const winner = data.winners[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      {/* Confetti-like particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{
              x: `${Math.random() * 100}vw`,
              y: -20,
              rotate: 0,
              scale: Math.random() * 0.5 + 0.5,
            }}
            animate={{
              y: "110vh",
              rotate: Math.random() * 720 - 360,
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              delay: Math.random() * 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute h-3 w-3 rounded-sm"
            style={{
              backgroundColor: [
                "#ef4444",
                "#3b82f6",
                "#eab308",
                "#22c55e",
                "#a855f7",
                "#f97316",
                "#ec4899",
              ][i % 7],
              opacity: 0.7,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.7, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 30 }}
        transition={{ type: "spring", stiffness: 250, damping: 22 }}
        className="relative z-10 mx-4 w-full max-w-md overflow-hidden rounded-2xl border border-amber-300/30 bg-[linear-gradient(160deg,rgba(40,20,70,0.96),rgba(18,10,40,0.98))] shadow-[0_30px_100px_rgba(200,100,50,0.3)]"
      >
        {/* Crown / Winner */}
        <div className="bg-gradient-to-b from-amber-500/20 to-transparent px-6 pb-2 pt-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="mx-auto mb-2 text-5xl"
          >
            👑
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-amber-300/60">
              {data.winners.length > 1 ? "Champions" : "Champion"}
            </p>
            <h2 className="mt-1 text-3xl font-black uppercase text-white">
              {data.winners.map((w) => w.name).join(" & ")}
            </h2>
            {winner && (
              <div className="mt-2 flex items-center justify-center gap-2">
                <div
                  className="h-5 w-5 rounded-full"
                  style={{
                    backgroundColor: PAWN_HEX[winner.pawnColor] || "#888",
                  }}
                />
                <span className="text-lg font-bold text-amber-300">
                  {winner.score} points
                </span>
              </div>
            )}
          </motion.div>
        </div>

        {/* Leaderboard */}
        <div className="space-y-2 p-5">
          {sorted.map((player, idx) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + idx * 0.08 }}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                idx === 0
                  ? "border-amber-300/30 bg-amber-500/10"
                  : "border-violet-200/12 bg-black/20"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-5 text-center text-sm font-black ${
                    idx === 0
                      ? "text-amber-300"
                      : idx === 1
                      ? "text-gray-300"
                      : "text-amber-700"
                  }`}
                >
                  {idx + 1}
                </span>
                <div
                  className="h-5 w-5 rounded-full"
                  style={{
                    backgroundColor: PAWN_HEX[player.pawnColor] || "#888",
                  }}
                />
                <span className="text-sm font-bold text-white">
                  {player.name}
                </span>
              </div>
              <span className="text-sm font-bold text-lime-300">
                {player.score}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Actions */}
        <div className="border-t border-violet-200/15 p-5">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPlayAgain}
            className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-3 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_24px_rgba(168,85,247,0.4)]"
          >
            Play Again
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
