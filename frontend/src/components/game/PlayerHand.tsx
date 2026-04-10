"use client";

import { motion } from "framer-motion";

/* ─── CARD DATA ────────────────────────────────────────────────── */

interface CardMeta {
  label: string;
  icon: string;
  desc: string;
  bg: string;
  bgHover: string;
  border: string;
}

const CARD_INFO: Record<string, CardMeta> = {
  up_1: {
    label: "Up 1",
    icon: "↑",
    desc: "Move a tiki up 1",
    bg: "linear-gradient(170deg, #4fc3f7 0%, #0277bd 100%)",
    bgHover: "linear-gradient(170deg, #81d4fa 0%, #0288d1 100%)",
    border: "#0277bd",
  },
  up_2: {
    label: "Up 2",
    icon: "↑↑",
    desc: "Move a tiki up 2",
    bg: "linear-gradient(170deg, #4dd0e1 0%, #00838f 100%)",
    bgHover: "linear-gradient(170deg, #80deea 0%, #00acc1 100%)",
    border: "#00838f",
  },
  up_3: {
    label: "Up 3",
    icon: "⇈",
    desc: "Move a tiki up 3",
    bg: "linear-gradient(170deg, #81c784 0%, #2e7d32 100%)",
    bgHover: "linear-gradient(170deg, #a5d6a7 0%, #388e3c 100%)",
    border: "#2e7d32",
  },
  topple: {
    label: "Topple",
    icon: "⤓",
    desc: "Send a tiki to the bottom",
    bg: "linear-gradient(170deg, #ffb74d 0%, #e65100 100%)",
    bgHover: "linear-gradient(170deg, #ffcc80 0%, #ef6c00 100%)",
    border: "#e65100",
  },
  tiki_toss: {
    label: "Tiki Toss",
    icon: "✕",
    desc: "Eliminate the bottom tiki",
    bg: "linear-gradient(170deg, #ef5350 0%, #b71c1c 100%)",
    bgHover: "linear-gradient(170deg, #e57373 0%, #c62828 100%)",
    border: "#b71c1c",
  },
};

/* ─── COMPONENT ────────────────────────────────────────────────── */

interface PlayerHandProps {
  cards: string[];
  selectedCard: string | null;
  onCardSelect: (cardId: string) => void;
  isMyTurn: boolean;
}

export default function PlayerHand({
  cards,
  selectedCard,
  onCardSelect,
  isMyTurn,
}: PlayerHandProps) {
  if (cards.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg"
        style={{
          background: "rgba(62,42,26,0.4)",
          border: "1px dashed rgba(160,130,90,0.3)",
          padding: "12px 24px",
          fontSize: "clamp(9px, 1.1vw, 13px)",
          color: "rgba(200,170,120,0.5)",
        }}
      >
        No cards remaining
      </div>
    );
  }

  const n = cards.length;

  return (
    <div
      className="relative flex items-end justify-center"
      style={{ minHeight: "clamp(80px, 11vw, 130px)" }}
    >
      {cards.map((cardId, idx) => {
        const info = CARD_INFO[cardId] || {
          label: cardId,
          icon: "?",
          desc: "",
          bg: "linear-gradient(170deg, #666 0%, #444 100%)",
          bgHover: "linear-gradient(170deg, #777 0%, #555 100%)",
          border: "#444",
        };
        const isSelected = selectedCard === cardId;

        // Fan geometry: spread cards in an arc
        const center = (n - 1) / 2;
        const offset = idx - center;
        const rotation = offset * 6; // degrees per card
        const yShift = Math.abs(offset) * 4; // arc dip

        return (
          <motion.button
            key={`${cardId}-${idx}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{
              opacity: 1,
              y: isSelected ? -(24 + yShift) : -yShift,
              rotate: isSelected ? 0 : rotation,
              scale: isSelected ? 1.12 : 1,
            }}
            whileHover={
              isMyTurn
                ? { y: -(18 + yShift), scale: 1.08, rotate: rotation * 0.3 }
                : undefined
            }
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={() => isMyTurn && onCardSelect(cardId)}
            disabled={!isMyTurn}
            className={`relative flex-shrink-0 ${
              isMyTurn ? "cursor-pointer" : "cursor-not-allowed"
            }`}
            style={{
              width: "clamp(56px, 7.5vw, 88px)",
              height: "clamp(78px, 10vw, 120px)",
              borderRadius: "clamp(6px, 0.8vw, 10px)",
              background: info.bg,
              border: isSelected
                ? "3px solid #ffd54f"
                : `2px solid ${info.border}`,
              boxShadow: isSelected
                ? `0 0 18px rgba(255,213,79,0.5), 0 6px 16px rgba(0,0,0,0.4), inset 0 1px 3px rgba(255,255,255,0.3)`
                : `0 4px 12px rgba(0,0,0,0.35), inset 0 1px 3px rgba(255,255,255,0.25)`,
              marginLeft: idx === 0 ? 0 : "clamp(-16px, -2vw, -10px)",
              transformOrigin: "bottom center",
              zIndex: isSelected ? 20 : idx,
              opacity: isMyTurn ? 1 : 0.5,
            }}
          >
            {/* Card face */}
            <div className="flex h-full w-full flex-col items-center justify-center gap-1">
              {/* Top-left type indicator */}
              <div
                className="absolute top-[6%] left-[10%] font-bold"
                style={{
                  fontSize: "clamp(6px, 0.8vw, 9px)",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                ♦
              </div>

              {/* Card icon */}
              <span
                className="font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
                style={{
                  fontSize: "clamp(18px, 2.5vw, 32px)",
                  color: "#fff",
                }}
              >
                {info.icon}
              </span>

              {/* Separator */}
              <div
                className="rounded-full"
                style={{
                  width: "60%",
                  height: "1px",
                  background: "rgba(255,255,255,0.25)",
                }}
              />

              {/* Card name */}
              <span
                className="font-bold uppercase tracking-[0.06em] drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
                style={{
                  fontSize: "clamp(6px, 0.9vw, 10px)",
                  color: "rgba(255,255,255,0.9)",
                }}
              >
                {info.label}
              </span>

              {/* Description */}
              <span
                className="px-1 text-center leading-tight"
                style={{
                  fontSize: "clamp(5px, 0.65vw, 7px)",
                  color: "rgba(255,255,255,0.45)",
                }}
              >
                {info.desc}
              </span>
            </div>

            {/* Shine overlay */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 rounded-t-[inherit]"
              style={{
                height: "40%",
                background: "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, transparent 100%)",
              }}
            />

            {/* Bottom-right type indicator */}
            <div
              className="absolute bottom-[6%] right-[10%] rotate-180 font-bold"
              style={{
                fontSize: "clamp(6px, 0.8vw, 9px)",
                color: "rgba(255,255,255,0.5)",
              }}
            >
              ♦
            </div>

            {/* Selected glow ring */}
            {isSelected && (
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
                animate={{ boxShadow: ["0 0 0 0px rgba(255,213,79,0.4)", "0 0 0 4px rgba(255,213,79,0)", "0 0 0 0px rgba(255,213,79,0.4)"] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
