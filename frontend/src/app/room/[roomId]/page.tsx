"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Orbitron } from "next/font/google";
import { useGameStore } from "@/lib/gameStore";
import PrismaticBurst from "@/components/effects/PrismaticBurst";
import GameBoard from "@/components/game/GameBoard";
import RoundSummary from "@/components/game/RoundSummary";
import GameOverScreen from "@/components/game/GameOverScreen";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const PAWN_HEX: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
  green: "#22c55e",
};

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomIdParam = params.roomId as string;
  const [copied, setCopied] = useState(false);

  const {
    initSocket,
    connected,
    playerId,
    roomId,
    players,
    isHost,
    hostId,
    totalRounds,
    status,
    startGame,
    setRounds,
    leaveRoom,
    error,
    roundScores,
    gameOverData,
    nextRound,
  } = useGameStore();

  useEffect(() => {
    if (!connected) {
      initSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If we don't have room state and aren't connected, redirect to lobby
  useEffect(() => {
    if (connected && !roomId && status === "idle") {
      router.push("/lobby");
    }
  }, [connected, roomId, status, router]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomIdParam);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleLeave = () => {
    leaveRoom();
    router.push("/lobby");
  };

  // ─── Playing / Round End / Game Over ────────────────────────
  if (status === "playing" || status === "round_end" || status === "game_over") {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#0a0e24] text-white">
        <GameBoard />

        <AnimatePresence>
          {status === "round_end" && roundScores && (
            <RoundSummary scores={roundScores} onNextRound={nextRound} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {status === "game_over" && gameOverData && (
            <GameOverScreen
              data={gameOverData}
              onPlayAgain={() => router.push("/lobby")}
            />
          )}
        </AnimatePresence>
      </main>
    );
  }

  // ─── Lobby / Waiting Room ──────────────────────────────────
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b1230] text-white">
      <div className="absolute inset-0 z-0">
        <PrismaticBurst
          animationType="rotate3d"
          intensity={2.2}
          speed={0.35}
          distort={3.6}
          paused={false}
          offset={{ x: 0, y: 0 }}
          hoverDampness={0.3}
          rayCount={0}
          mixBlendMode="lighten"
          colors={["#ff007a", "#4d3dff", "#ffffff"]}
          color0="#9141ac"
          color1="#e5a50a"
          color2="#1a5fb4"
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
        {/* Room header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-center"
        >
          <p className="mb-2 text-xs uppercase tracking-[0.3em] text-white/40">
            Room Code
          </p>
          <button
            onClick={copyCode}
            className="group relative inline-flex items-center gap-3"
          >
            <h1
              className={`${orbitron.className} text-4xl font-black tracking-[0.3em] text-cyan-200 sm:text-5xl`}
            >
              {roomIdParam}
            </h1>
            <span className="rounded-md border border-cyan-200/20 bg-cyan-500/10 px-2 py-1 text-[0.6rem] uppercase tracking-[0.15em] text-cyan-300 transition-all group-hover:bg-cyan-500/20">
              {copied ? "Copied!" : "Copy"}
            </span>
          </button>
          <p className="mt-2 text-sm text-white/40">
            Share this code with friends to join
          </p>
        </motion.div>

        {/* Room card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-lg overflow-hidden rounded-2xl border border-violet-300/25 bg-[linear-gradient(145deg,rgba(30,15,60,0.92),rgba(12,8,32,0.95))] shadow-[0_20px_60px_rgba(100,50,200,0.3)] backdrop-blur-xl"
        >
          {/* Settings bar */}
          <div className="flex items-center justify-between border-b border-violet-200/15 px-5 py-3">
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/50">
              {players.length} / 4 Players
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[0.65rem] uppercase tracking-[0.15em] text-white/40">
                Rounds:
              </span>
              {isHost ? (
                <select
                  value={totalRounds}
                  onChange={(e) => setRounds(Number(e.target.value))}
                  className="rounded-md border border-violet-200/20 bg-black/40 px-2 py-1 text-xs text-violet-200 outline-none"
                >
                  <option value={1}>1</option>
                  <option value={3}>3</option>
                  <option value={5}>5</option>
                </select>
              ) : (
                <span className="text-xs font-bold text-violet-200">
                  {totalRounds}
                </span>
              )}
            </div>
          </div>

          {/* Player list */}
          <div className="space-y-2 p-5">
            <AnimatePresence mode="popLayout">
              {players.map((player, idx) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between rounded-xl border border-violet-200/15 bg-black/30 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-full shadow-[0_0_12px_rgba(0,0,0,0.3)]"
                      style={{
                        backgroundColor:
                          PAWN_HEX[
                            ["red", "blue", "yellow", "green"][idx]
                          ] || "#888",
                      }}
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        {player.name}
                      </p>
                      <p className="text-[0.6rem] uppercase tracking-[0.15em] text-white/40">
                        {["red", "blue", "yellow", "green"][idx]} pawn
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {player.id === hostId && (
                      <span className="rounded-full border border-amber-200/40 bg-amber-500/15 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.15em] text-amber-300">
                        Host
                      </span>
                    )}
                    {player.id === playerId && (
                      <span className="rounded-full border border-lime-200/40 bg-lime-500/15 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.15em] text-lime-300">
                        You
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Empty slots */}
            {Array.from({ length: 4 - players.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="flex items-center justify-center rounded-xl border border-dashed border-violet-200/10 py-3 text-xs text-white/20"
              >
                Waiting for player...
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-violet-200/15 p-5">
            <button
              onClick={handleLeave}
              className="flex-1 rounded-lg border border-red-400/30 bg-red-500/10 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-red-300 transition-all hover:bg-red-500/20"
            >
              Leave
            </button>
            {isHost ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startGame}
                disabled={players.length < 2}
                className="flex-[2] rounded-lg bg-gradient-to-r from-lime-500 to-emerald-500 py-2.5 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_24px_rgba(34,197,94,0.4)] transition-all disabled:opacity-30 disabled:shadow-none"
              >
                Start Game{players.length < 2 ? " (Need 2+)" : ""}
              </motion.button>
            ) : (
              <div className="flex flex-[2] items-center justify-center rounded-lg border border-violet-200/15 bg-black/20 py-2.5 text-xs text-white/40">
                Waiting for host to start...
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="border-t border-red-400/20 bg-red-500/10 px-5 py-2 text-center text-xs text-red-300">
              {error}
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
