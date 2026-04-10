"use client";

import { motion } from "framer-motion";
import { useGameStore } from "@/lib/gameStore";
import TikiColumn from "./TikiColumn";
import ScoreTrack from "./ScoreTrack";
import PlayerHand from "./PlayerHand";
import SecretObjective from "./SecretObjective";
import OpponentPanel from "./OpponentPanel";

/* ─── PAWN COLOURS ─────────────────────────────────────────────── */
const PAWN_HEX: Record<string, string> = {
  red: "#e53935",
  blue: "#1e88e5",
  yellow: "#fdd835",
  green: "#43a047",
};

export default function GameBoard() {
  const {
    board,
    players,
    playerId,
    currentTurnIndex,
    roundNumber,
    totalRounds,
    hand,
    secretObjective,
    selectedCard,
    isMyTurn,
    pendingAnimation,
    selectCard,
    playCard,
    roomId,
    waitingForReconnect,
  } = useGameStore();

  const currentPlayer = players[currentTurnIndex];
  const me = players.find((p) => p.id === playerId);
  const opponents = players.filter((p) => p.id !== playerId);

  const handleTikiClick = (tikiColor: string) => {
    if (!isMyTurn || !selectedCard) return;
    if (selectedCard === "tiki_toss") return;
    if (roomId) playCard(selectedCard, tikiColor);
  };

  const handleCardPlay = (cardId: string) => {
    if (!isMyTurn) return;
    if (cardId === "tiki_toss") {
      playCard(cardId);
    } else {
      selectCard(cardId === selectedCard ? null : cardId);
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: "linear-gradient(180deg, #1a120a 0%, #2a1c10 50%, #1a120a 100%)" }}
    >
      {/* ─── TOP BAR ───────────────────────────────────────────── */}
      <header
        className="relative z-20 flex items-center justify-between px-4 py-2 sm:px-6"
        style={{
          background: "linear-gradient(90deg, #3e2a1a, #4a3220, #3e2a1a)",
          borderBottom: "2px solid #5c3d24",
          boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
        }}
      >
        <div className="flex items-center gap-3">
          <h2
            className="font-serif font-black uppercase tracking-[0.08em]"
            style={{
              fontSize: "clamp(12px, 1.6vw, 18px)",
              color: "#d4a76a",
              textShadow: "0 1px 3px rgba(0,0,0,0.5)",
            }}
          >
            🏝️ Tiki Topple
          </h2>
          <span
            className="rounded-full font-bold uppercase tracking-[0.12em]"
            style={{
              fontSize: "clamp(7px, 0.9vw, 11px)",
              padding: "2px 10px",
              background: "rgba(212,167,106,0.15)",
              border: "1px solid rgba(212,167,106,0.3)",
              color: "#d4a76a",
            }}
          >
            Round {roundNumber}/{totalRounds}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {currentPlayer && (
            <span
              className="font-bold"
              style={{
                fontSize: "clamp(9px, 1.1vw, 13px)",
                color: isMyTurn ? "#a5d6a7" : "rgba(212,167,106,0.6)",
              }}
            >
              {isMyTurn ? "⚡ Your Turn" : `${currentPlayer.name}'s Turn`}
            </span>
          )}
        </div>
      </header>

      {/* ─── RECONNECT — per-player, not full-width freeze ───── */}
      {/* Handled inside OpponentPanel as a greyed-out state */}

      {/* ─── MAIN GAME AREA ────────────────────────────────────── */}
      <div className="relative flex flex-1 flex-col lg:flex-row">
        {/* ── Left sidebar: Opponents ─────────────────────────── */}
        <aside
          className="w-full p-3 lg:w-52 lg:border-r xl:w-60"
          style={{
            background: "rgba(30,18,10,0.85)",
            borderColor: "rgba(92,61,36,0.4)",
          }}
        >
          <OpponentPanel
            opponents={opponents}
            currentTurnIndex={currentTurnIndex}
            players={players}
            disconnectedPlayerId={waitingForReconnect?.playerId || null}
          />
        </aside>

        {/* ── Centre: THE BOARD ────────────────────────────────── */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 lg:px-6">
          {/* Board surface — fixed aspect ratio container */}
          <div
            className="relative"
            style={{
              aspectRatio: "5 / 8",
              height: "min(75vh, 680px)",
              maxWidth: "100%",
              /* Tropical sandy board background */
              background: `
                radial-gradient(ellipse at 30% 40%, rgba(230,200,140,0.15) 0%, transparent 50%),
                radial-gradient(ellipse at 70% 60%, rgba(200,160,100,0.1) 0%, transparent 50%),
                linear-gradient(170deg, #c49e6a 0%, #b8894f 15%, #d4a76a 30%, #c29557 50%, #b08040 70%, #c49e6a 85%, #a07838 100%)
              `,
              borderRadius: "clamp(8px, 1.2vw, 14px)",
              border: "3px solid #7a5530",
              boxShadow: `
                inset 0 0 30px rgba(0,0,0,0.15),
                0 8px 32px rgba(0,0,0,0.5),
                0 2px 6px rgba(0,0,0,0.3)
              `,
            }}
          >
            {/* Grain/noise texture overlay */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: "inherit",
                background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='4' height='4' fill='%23000' fill-opacity='0.03'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%23fff' fill-opacity='0.02'/%3E%3C/svg%3E")`,
                opacity: 0.6,
              }}
            />

            {/* Center watermark text */}
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center select-none"
              style={{ opacity: 0.08 }}
            >
              <span
                className="font-serif font-black uppercase"
                style={{
                  fontSize: "clamp(20px, 4vw, 48px)",
                  letterSpacing: "0.15em",
                  color: "#3e2a1a",
                }}
              >
                TIKI
              </span>
              <span
                className="font-serif font-black uppercase"
                style={{
                  fontSize: "clamp(20px, 4vw, 48px)",
                  letterSpacing: "0.15em",
                  color: "#3e2a1a",
                }}
              >
                TOPPLE
              </span>
            </div>

            {/* ── Score Track (U-shaped stone tiles) ──────────── */}
            <ScoreTrack players={players} />

            {/* ── Tiki Column (centered on the board) ─────────── */}
            <div
              className="absolute flex items-center justify-center"
              style={{
                left: "50%",
                top: "52%",
                transform: "translate(-50%, -50%)",
              }}
            >
              <TikiColumn
                column={board.tikiColumn}
                eliminatedTikis={board.eliminatedTikis}
                onTikiClick={handleTikiClick}
                selectedCard={selectedCard}
                pendingAnimation={pendingAnimation}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ─── BOTTOM PANEL: Player's hand ───────────────────────── */}
      <div
        className="relative z-20 px-4 py-3 sm:px-6"
        style={{
          background: "linear-gradient(0deg, #1a120a 0%, #2a1c10 100%)",
          borderTop: "2px solid #5c3d24",
          boxShadow: "0 -4px 12px rgba(0,0,0,0.3)",
        }}
      >
        <div className="flex items-end justify-between gap-4">
          {/* Secret objective */}
          <SecretObjective colors={secretObjective} />

          {/* Card fan */}
          <PlayerHand
            cards={hand}
            selectedCard={selectedCard}
            onCardSelect={handleCardPlay}
            isMyTurn={isMyTurn}
          />

          {/* My score */}
          {me && (
            <div
              className="hidden flex-col items-center gap-1 sm:flex"
              style={{
                fontSize: "clamp(8px, 1vw, 12px)",
                color: "rgba(212,167,106,0.7)",
              }}
            >
              <div
                className="rounded-full"
                style={{
                  width: "clamp(14px, 1.8vw, 22px)",
                  height: "clamp(14px, 1.8vw, 22px)",
                  backgroundColor: PAWN_HEX[me.pawnColor || "red"],
                  boxShadow: "0 2px 4px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.3)",
                }}
              />
              <span className="font-bold">{me.score ?? 0} pts</span>
            </div>
          )}
        </div>

        {/* Card play instruction */}
        {isMyTurn && selectedCard && selectedCard !== "tiki_toss" && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-center font-bold"
            style={{
              fontSize: "clamp(8px, 1vw, 12px)",
              color: "#d4a76a",
            }}
          >
            ▲ Click a tiki to play{" "}
            <strong className="uppercase" style={{ color: "#ffd54f" }}>
              {selectedCard.replace("_", " ")}
            </strong>
          </motion.p>
        )}
      </div>
    </div>
  );
}
