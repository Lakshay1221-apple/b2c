"use client";

import { motion } from "framer-motion";
import type { PlayerInfo } from "@/lib/gameStore";

/* ─── PAWN COLOURS ─────────────────────────────────────────────── */
const PAWN_HEX: Record<string, string> = {
  red: "#e53935",
  blue: "#1e88e5",
  yellow: "#fdd835",
  green: "#43a047",
};

/* ─── U-SHAPE TRACK COORDINATES ────────────────────────────────── */
/* Percentage-based (x%, y%) in a 5:8 aspect container,
   matching the physical Tiki Topple board layout:
   - Left column: 1→14 (bottom → top)
   - Top row: 15→17 (left → right)
   - Right column: 18→35 (top → bottom)
   - Start at bottom-left                                         */

interface TrackTile { x: number; y: number; label: string }

const TRACK: TrackTile[] = [
  // 0 = START
  { x: 7,  y: 95, label: "S" },
  // 1–14: left column, bottom → top
  { x: 7,  y: 89, label: "1" },
  { x: 7,  y: 83, label: "2" },
  { x: 7,  y: 77, label: "3" },
  { x: 7,  y: 71, label: "4" },
  { x: 7,  y: 65, label: "5" },
  { x: 7,  y: 59, label: "6" },
  { x: 7,  y: 53, label: "7" },
  { x: 7,  y: 47, label: "8" },
  { x: 7,  y: 41, label: "9" },
  { x: 7,  y: 35, label: "10" },
  { x: 7,  y: 29, label: "11" },
  { x: 7,  y: 23, label: "12" },
  { x: 7,  y: 17, label: "13" },
  { x: 7,  y: 11, label: "14" },
  // 15–17: top row, left → right
  { x: 28, y: 3.5, label: "15" },
  { x: 44, y: 3.5, label: "16" },
  { x: 60, y: 3.5, label: "17" },
  // 18–35: right column, top → bottom
  { x: 87, y: 7,  label: "18" },
  { x: 87, y: 12.2, label: "19" },
  { x: 87, y: 17.4, label: "20" },
  { x: 87, y: 22.6, label: "21" },
  { x: 87, y: 27.8, label: "22" },
  { x: 87, y: 33, label: "23" },
  { x: 87, y: 38.2, label: "24" },
  { x: 87, y: 43.4, label: "25" },
  { x: 87, y: 48.6, label: "26" },
  { x: 87, y: 53.8, label: "27" },
  { x: 87, y: 59, label: "28" },
  { x: 87, y: 64.2, label: "29" },
  { x: 87, y: 69.4, label: "30" },
  { x: 87, y: 74.6, label: "31" },
  { x: 87, y: 79.8, label: "32" },
  { x: 87, y: 85, label: "33" },
  { x: 87, y: 90.2, label: "34" },
  { x: 87, y: 95.4, label: "35" },
];

/* ─── COMPONENT ────────────────────────────────────────────────── */

interface ScoreTrackProps {
  players: PlayerInfo[];
}

export default function ScoreTrack({ players }: ScoreTrackProps) {
  const getPlayersAtPosition = (pos: number) =>
    players.filter((p) => (p.score ?? 0) === pos);

  return (
    <>
      {TRACK.map((tile, idx) => {
        const playersHere = getPlayersAtPosition(idx);
        const isStart = idx === 0;
        const isLandmark = idx % 5 === 0 && idx > 0;

        return (
          <div
            key={idx}
            className="absolute flex items-center justify-center"
            style={{
              left: `${tile.x}%`,
              top: `${tile.y}%`,
              width: "8%",
              height: "4.8%",
              transform: "translate(-50%, -50%)",
            }}
          >
            {/* Stone tile */}
            <div
              className={`relative flex h-full w-full items-center justify-center rounded-[42%] transition-all ${
                isStart
                  ? "shadow-[inset_0_2px_3px_rgba(255,255,255,0.25),inset_0_-2px_3px_rgba(0,0,0,0.25),0_2px_5px_rgba(0,0,0,0.35)]"
                  : "shadow-[inset_0_1px_3px_rgba(255,255,255,0.2),inset_0_-2px_3px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.3)]"
              }`}
              style={{
                background: isStart
                  ? "radial-gradient(ellipse at 35% 30%, #a0d468, #6d8b44)"
                  : isLandmark
                  ? "radial-gradient(ellipse at 35% 30%, #cda46f, #8b6d46, #6d5234)"
                  : "radial-gradient(ellipse at 35% 30%, #b8a080, #8e7a60, #6e5c42)",
              }}
            >
              {/* Tile number */}
              <span
                className="select-none font-serif font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
                style={{
                  fontSize: "clamp(7px, 1.4vw, 14px)",
                  color: isStart ? "#fff" : "#f5f0e6",
                }}
              >
                {isStart ? "★" : tile.label}
              </span>
            </div>

            {/* Pawns on this tile */}
            {playersHere.length > 0 && (
              <div
                className="absolute flex gap-[2px]"
                style={{
                  bottom: "-30%",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              >
                {playersHere.map((p) => (
                  <motion.div
                    key={p.id}
                    layoutId={`pawn-${p.id}`}
                    className="rounded-full"
                    style={{
                      width: "clamp(8px, 1.2vw, 14px)",
                      height: "clamp(8px, 1.2vw, 14px)",
                      backgroundColor: PAWN_HEX[p.pawnColor || "red"],
                      boxShadow: `0 2px 4px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.35)`,
                    }}
                    transition={{ type: "spring", stiffness: 180, damping: 22 }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Palm frond decorations at corners */}
      <div className="pointer-events-none absolute left-[1%] bottom-[2%] text-xl opacity-60 select-none">
        🌿
      </div>
      <div className="pointer-events-none absolute right-[2%] bottom-[2%] text-xl opacity-60 -scale-x-100 select-none">
        🌿
      </div>
      <div className="pointer-events-none absolute right-[15%] top-[12%] text-sm opacity-40 select-none">
        🌴
      </div>
      <div className="pointer-events-none absolute left-[15%] bottom-[5%] text-sm opacity-40 select-none">
        🌴
      </div>
    </>
  );
}
