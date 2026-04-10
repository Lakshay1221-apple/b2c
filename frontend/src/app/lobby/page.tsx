"use client";

import PrismaticBurst from "@/components/effects/PrismaticBurst";
import { useGameStore } from "@/lib/gameStore";
import { motion } from "framer-motion";
import { Orbitron } from "next/font/google";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

export default function LobbyPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"create" | "join">("create");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [roundCount, setRoundCount] = useState(3);

  const {
    initSocket,
    setPlayerName,
    createRoom,
    joinRoom,
    roomId,
    status,
    connected,
    error,
  } = useGameStore();

  useEffect(() => {
    initSocket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigate to room page when room is created/joined
  useEffect(() => {
    if (roomId && status === "lobby") {
      router.push(`/room/${roomId}`);
    }
  }, [roomId, status, router]);

  const handleCreate = () => {
    if (!name.trim()) return;
    setPlayerName(name.trim());
    createRoom(roundCount);
  };

  const handleJoin = () => {
    if (!name.trim() || !roomCode.trim()) return;
    setPlayerName(name.trim());
    joinRoom(roomCode.trim().toUpperCase());
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b1230] text-white">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <PrismaticBurst
          animationType="rotate3d"
          intensity={2.8}
          speed={0.4}
          distort={4.2}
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

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-start px-4 pt-8 pb-0">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4 text-center"
        >
          <button
            onClick={() => router.push("/")}
            className="mb-4 text-xs uppercase tracking-[0.3em] text-white/40 transition-colors hover:text-white/70"
          >
            ← Back to Home
          </button>
          <h1
            className={`${orbitron.className} bg-gradient-to-r from-[#6a74ff] via-[#c851ff] to-[#ff7f5d] bg-clip-text text-3xl font-black uppercase tracking-[0.04em] text-transparent sm:text-4xl`}
          >
            ENTER THE ARENA
          </h1>
          <p className="mt-1 text-xs text-white/50">
            Create a room or join an existing battle
          </p>
        </motion.div>

        {/* Connection status */}
        <div className="mb-3 flex items-center gap-2 text-xs text-white/50">
          <span
            className={`inline-block h-2 w-2 rounded-full ${connected ? "bg-lime-400 shadow-[0_0_8px_rgba(163,230,53,0.6)]" : "bg-red-400 animate-pulse"
              }`}
          />
          {connected ? "Connected" : "Connecting..."}
        </div>

        {/* Main card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-violet-300/25 bg-[linear-gradient(145deg,rgba(30,15,60,0.92),rgba(12,8,32,0.95))] shadow-[0_20px_60px_rgba(100,50,200,0.3)] backdrop-blur-xl"
        >
          {/* Tabs */}
          <div className="flex border-b border-violet-200/15">
            <button
              onClick={() => setTab("create")}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-all ${tab === "create"
                ? "bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 text-white"
                : "text-white/40 hover:text-white/70"
                }`}
            >
              Create Room
            </button>
            <button
              onClick={() => setTab("join")}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-all ${tab === "join"
                ? "bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-white"
                : "text-white/40 hover:text-white/70"
                }`}
            >
              Join Room
            </button>
          </div>

          <div className="p-6">
            {/* Player name */}
            <div className="mb-5">
              <label className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/50">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name..."
                maxLength={16}
                className="w-full rounded-lg border border-violet-200/20 bg-black/40 px-4 py-2.5 text-sm text-white placeholder-white/25 outline-none transition-all focus:border-violet-400/50 focus:shadow-[0_0_20px_rgba(139,92,246,0.2)]"
              />
            </div>

            {tab === "create" ? (
              <>
                {/* Round selector */}
                <div className="mb-5">
                  <label className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/50">
                    Number of Rounds
                  </label>
                  <div className="flex gap-2">
                    {[1, 3, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setRoundCount(n)}
                        className={`flex-1 rounded-lg border py-2 text-sm font-bold transition-all ${roundCount === n
                          ? "border-violet-400/60 bg-violet-500/30 text-violet-200 shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                          : "border-violet-200/15 bg-black/20 text-white/40 hover:text-white/60"
                          }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCreate}
                  disabled={!name.trim() || !connected}
                  className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-3 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_30px_rgba(168,85,247,0.4)] transition-all disabled:opacity-40 disabled:shadow-none"
                >
                  Create Room
                </motion.button>
              </>
            ) : (
              <>
                {/* Room code input */}
                <div className="mb-5">
                  <label className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/50">
                    Room Code
                  </label>
                  <input
                    type="text"
                    value={roomCode}
                    onChange={(e) =>
                      setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
                    }
                    placeholder="e.g. X7K9P2"
                    maxLength={6}
                    className="w-full rounded-lg border border-cyan-200/20 bg-black/40 px-4 py-2.5 text-center font-mono text-lg font-bold tracking-[0.4em] text-cyan-200 placeholder-white/20 outline-none transition-all focus:border-cyan-400/50 focus:shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleJoin}
                  disabled={!name.trim() || roomCode.length !== 6 || !connected}
                  className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 py-3 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_30px_rgba(6,182,212,0.4)] transition-all disabled:opacity-40 disabled:shadow-none"
                >
                  Join Room
                </motion.button>
              </>
            )}

            {/* Error display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-2 text-center text-xs text-red-300"
              >
                {error}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Instructions */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-3 max-w-sm text-center text-xs leading-5 text-white/30"
        >
          Create a room and share the 6-character code with friends.
          <br />
          2-4 players can join before the host starts the game.
        </motion.p>
      </div>
    </main>
  );
}
