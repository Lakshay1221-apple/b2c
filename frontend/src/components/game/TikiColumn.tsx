"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { AnimationData } from "@/lib/gameStore";

/* ─── TIKI FACE SVGs ───────────────────────────────────────────── */
/* Each tiki gets a unique carved-wood face rendered as inline SVG. */

function TikiFace({ color }: { color: string }) {
  const c = "#1a1008"; // dark carved line colour

  const faces: Record<string, React.ReactNode> = {
    blue: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Angry V brows */}
        <path d="M8 14L20 20M48 14L36 20" stroke={c} strokeWidth="3.5" strokeLinecap="round"/>
        {/* Narrow angry eyes */}
        <rect x="10" y="22" width="13" height="5" rx="1" fill={c}/>
        <rect x="33" y="22" width="13" height="5" rx="1" fill={c}/>
        {/* Eye glints */}
        <rect x="14" y="23" width="3" height="2" rx="1" fill="#fff" fillOpacity="0.5"/>
        <rect x="37" y="23" width="3" height="2" rx="1" fill="#fff" fillOpacity="0.5"/>
        {/* Nose ridge */}
        <path d="M28 20V40M22 40H34" stroke={c} strokeWidth="3" strokeLinecap="round"/>
        {/* Fanged mouth */}
        <rect x="12" y="46" width="32" height="10" rx="3" fill={c} fillOpacity="0.35"/>
        <path d="M12 50H44" stroke={c} strokeWidth="2"/>
        <path d="M18 46V56M28 46V56M38 46V56" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    yellow: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Wide surprised brows */}
        <path d="M10 14C14 10 20 10 24 14M32 14C36 10 42 10 46 14" stroke={c} strokeWidth="3" strokeLinecap="round"/>
        {/* Big round eyes */}
        <circle cx="17" cy="24" r="7" fill={c}/>
        <circle cx="39" cy="24" r="7" fill={c}/>
        <circle cx="17" cy="23" r="2.5" fill="#fff" fillOpacity="0.55"/>
        <circle cx="39" cy="23" r="2.5" fill="#fff" fillOpacity="0.55"/>
        {/* Small nose */}
        <path d="M24 38L28 34L32 38" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* O-mouth */}
        <ellipse cx="28" cy="50" rx="8" ry="7" fill={c} fillOpacity="0.3"/>
        <ellipse cx="28" cy="50" rx="8" ry="7" stroke={c} strokeWidth="2.5"/>
      </svg>
    ),
    red: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Fierce angular brows */}
        <path d="M6 18L22 14M50 18L34 14" stroke={c} strokeWidth="4" strokeLinecap="round"/>
        {/* Diamond eyes */}
        <path d="M17 20L22 25L17 30L12 25Z" fill={c}/>
        <path d="M39 20L44 25L39 30L34 25Z" fill={c}/>
        <circle cx="17" cy="25" r="2" fill="#fff" fillOpacity="0.4"/>
        <circle cx="39" cy="25" r="2" fill="#fff" fillOpacity="0.4"/>
        {/* Broad nose */}
        <path d="M28 22V38M20 38L28 34L36 38" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Snarling teeth */}
        <rect x="10" y="44" width="36" height="14" rx="3" fill={c} fillOpacity="0.3"/>
        <path d="M10 50H46" stroke={c} strokeWidth="2"/>
        <path d="M16 44L19 50L22 44M26 44L28 50L30 44M34 44L37 50L40 44" stroke={c} strokeWidth="1.8"/>
      </svg>
    ),
    purple: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Thin arched brows */}
        <path d="M10 16C16 12 24 14 26 16M30 16C32 14 40 12 46 16" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
        {/* Narrow slit eyes */}
        <path d="M8 24H24M32 24H48" stroke={c} strokeWidth="4" strokeLinecap="round"/>
        <circle cx="16" cy="24" r="1.5" fill="#fff" fillOpacity="0.5"/>
        <circle cx="40" cy="24" r="1.5" fill="#fff" fillOpacity="0.5"/>
        {/* Long nose */}
        <path d="M28 18V42" stroke={c} strokeWidth="3" strokeLinecap="round"/>
        {/* Wavy mystic mouth */}
        <path d="M12 52C18 48 22 54 28 50C34 46 38 54 44 50" stroke={c} strokeWidth="3" strokeLinecap="round"/>
      </svg>
    ),
    green: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Heavy rectangular brows */}
        <rect x="8" y="12" width="16" height="4" rx="1" fill={c}/>
        <rect x="32" y="12" width="16" height="4" rx="1" fill={c}/>
        {/* Half-circle stoic eyes */}
        <path d="M10 26A7 7 0 0 1 24 26" fill={c}/>
        <path d="M32 26A7 7 0 0 1 46 26" fill={c}/>
        <circle cx="17" cy="24" r="2" fill="#fff" fillOpacity="0.45"/>
        <circle cx="39" cy="24" r="2" fill="#fff" fillOpacity="0.45"/>
        {/* Wide nose bar */}
        <rect x="22" y="30" width="12" height="12" rx="2" fill={c} fillOpacity="0.25"/>
        <path d="M28 28V42" stroke={c} strokeWidth="3"/>
        {/* Stern mouth */}
        <path d="M14 52H42" stroke={c} strokeWidth="4" strokeLinecap="round"/>
      </svg>
    ),
    orange: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Happy curved brows */}
        <path d="M10 18C14 12 22 12 26 16M30 16C34 12 42 12 46 18" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
        {/* Crescent happy eyes */}
        <path d="M10 22C14 28 22 28 26 22" stroke={c} strokeWidth="3" strokeLinecap="round" fill={c} fillOpacity="0.15"/>
        <path d="M30 22C34 28 42 28 46 22" stroke={c} strokeWidth="3" strokeLinecap="round" fill={c} fillOpacity="0.15"/>
        {/* Small nose */}
        <path d="M26 34L28 30L30 34" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Wide toothy grin */}
        <path d="M10 44C18 56 38 56 46 44" stroke={c} strokeWidth="3" fill={c} fillOpacity="0.2"/>
        <path d="M16 48L20 44L24 48L28 44L32 48L36 44L40 48" stroke={c} strokeWidth="1.5"/>
      </svg>
    ),
    brown: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Crown decoration */}
        <path d="M14 8L20 4L28 10L36 4L42 8" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M14 8H42" stroke={c} strokeWidth="2"/>
        {/* Deep-set round eyes */}
        <circle cx="17" cy="26" r="7" fill={c} fillOpacity="0.2"/>
        <circle cx="39" cy="26" r="7" fill={c} fillOpacity="0.2"/>
        <circle cx="17" cy="26" r="4.5" fill={c}/>
        <circle cx="39" cy="26" r="4.5" fill={c}/>
        <circle cx="16" cy="25" r="1.5" fill="#fff" fillOpacity="0.4"/>
        <circle cx="38" cy="25" r="1.5" fill="#fff" fillOpacity="0.4"/>
        {/* Vertical nose */}
        <path d="M28 22V40M24 40L28 36L32 40" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
        {/* Thin stern mouth */}
        <path d="M16 50H40" stroke={c} strokeWidth="3.5" strokeLinecap="round"/>
      </svg>
    ),
    pink: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Worried upward brows */}
        <path d="M10 20C14 12 20 14 24 16M46 20C42 12 36 14 32 16" stroke={c} strokeWidth="3" strokeLinecap="round"/>
        {/* Droopy sad eyes */}
        <ellipse cx="17" cy="26" rx="7" ry="5" fill={c}/>
        <ellipse cx="39" cy="26" rx="7" ry="5" fill={c}/>
        <circle cx="15" cy="25" r="2" fill="#fff" fillOpacity="0.45"/>
        <circle cx="37" cy="25" r="2" fill="#fff" fillOpacity="0.45"/>
        {/* Tear drop */}
        <circle cx="24" cy="32" r="1.5" fill="#fff" fillOpacity="0.3"/>
        {/* Small nose */}
        <path d="M28 34V40" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
        {/* Wavy open wailing mouth */}
        <path d="M14 46C18 42 22 48 28 44C34 40 38 48 42 44" stroke={c} strokeWidth="2.5"/>
        <ellipse cx="28" cy="52" rx="10" ry="6" fill={c} fillOpacity="0.25" stroke={c} strokeWidth="2"/>
      </svg>
    ),
    grey: (
      <svg viewBox="0 0 56 64" fill="none" className="h-full w-full">
        {/* Hollow skull eyes */}
        <circle cx="17" cy="22" r="8" fill={c} fillOpacity="0.25"/>
        <circle cx="39" cy="22" r="8" fill={c} fillOpacity="0.25"/>
        <circle cx="17" cy="22" r="5" fill={c}/>
        <circle cx="39" cy="22" r="5" fill={c}/>
        <circle cx="16" cy="21" r="1.8" fill="#fff" fillOpacity="0.3"/>
        <circle cx="38" cy="21" r="1.8" fill="#fff" fillOpacity="0.3"/>
        {/* Inverted triangle nose */}
        <path d="M24 34L28 28L32 34Z" fill={c} fillOpacity="0.4"/>
        <path d="M24 34L28 28L32 34" stroke={c} strokeWidth="2" strokeLinejoin="round"/>
        {/* Skeletal teeth jaw */}
        <rect x="12" y="42" width="32" height="14" rx="3" fill={c} fillOpacity="0.2"/>
        <path d="M12 48H44" stroke={c} strokeWidth="2"/>
        <path d="M16 42V56M22 42V56M28 42V56M34 42V56M40 42V56" stroke={c} strokeWidth="1.5"/>
      </svg>
    ),
  };

  return <>{faces[color] || faces.grey}</>;
}

/* ─── TIKI COLOUR STYLES ───────────────────────────────────────── */

interface TikiStyle {
  bg: string;
  bgDark: string;
  bgLight: string;
  label: string;
}

const TIKI_STYLES: Record<string, TikiStyle> = {
  blue:   { bg: "#2e86c1", bgDark: "#1a5276", bgLight: "#7ec8e3", label: "Blue" },
  yellow: { bg: "#f1c40f", bgDark: "#b7950b", bgLight: "#f9e74a", label: "Yellow" },
  red:    { bg: "#c0392b", bgDark: "#7b241c", bgLight: "#ef5350", label: "Red" },
  purple: { bg: "#7b1fa2", bgDark: "#4a148c", bgLight: "#ba68c8", label: "Purple" },
  green:  { bg: "#2e7d32", bgDark: "#1b5e20", bgLight: "#66bb6a", label: "Green" },
  orange: { bg: "#e65100", bgDark: "#bf360c", bgLight: "#ffb74d", label: "Orange" },
  brown:  { bg: "#5d4037", bgDark: "#3e2723", bgLight: "#a1887f", label: "Brown" },
  pink:   { bg: "#c2185b", bgDark: "#880e4f", bgLight: "#f48fb1", label: "Pink" },
  grey:   { bg: "#546e7a", bgDark: "#263238", bgLight: "#90a4ae", label: "Grey" },
};

/* ─── COMPONENT ────────────────────────────────────────────────── */

interface TikiColumnProps {
  column: string[];
  eliminatedTikis: string[];
  onTikiClick: (color: string) => void;
  selectedCard: string | null;
  pendingAnimation: AnimationData | null;
}

export default function TikiColumn({
  column,
  eliminatedTikis,
  onTikiClick,
  selectedCard,
  pendingAnimation,
}: TikiColumnProps) {
  const isTargetable = selectedCard && selectedCard !== "tiki_toss";

  return (
    <div className="flex flex-col items-center" style={{ gap: "clamp(2px, 0.3vw, 4px)" }}>
      {/* Top marker */}
      <div
        className="flex items-center justify-center select-none"
        style={{ fontSize: "clamp(7px, 1vw, 11px)" }}
      >
        <span className="font-bold uppercase tracking-[0.15em] text-amber-900/60">
          ▲ Top
        </span>
      </div>

      {/* The groove container — looks like the carved wooden channel */}
      <div
        className="relative overflow-hidden rounded-lg"
        style={{
          background: "linear-gradient(180deg, #3e2a1a 0%, #2a1c10 50%, #3e2a1a 100%)",
          padding: "clamp(3px, 0.5vw, 6px) clamp(2px, 0.3vw, 4px)",
          boxShadow: "inset 0 3px 8px rgba(0,0,0,0.6), inset 0 -3px 8px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.5)",
        }}
      >
        {/* Inner groove */}
        <div
          className="flex flex-col"
          style={{ gap: "clamp(1px, 0.15vw, 2px)" }}
        >
          <AnimatePresence mode="popLayout">
            {column.map((color, idx) => {
              const style = TIKI_STYLES[color] || TIKI_STYLES.grey;
              const isAnimating = pendingAnimation?.tikiColor === color;

              return (
                <motion.button
                  key={color}
                  layout
                  initial={{ opacity: 0, x: -30, scale: 0.85 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: isAnimating ? 1.06 : 1,
                  }}
                  exit={{
                    opacity: 0,
                    y: 60,
                    rotateZ: 15,
                    scale: 0.5,
                    transition: { duration: 0.5, ease: "easeIn" },
                  }}
                  transition={{
                    layout: { type: "spring", stiffness: 280, damping: 28 },
                    duration: 0.3,
                  }}
                  onClick={() => onTikiClick(color)}
                  disabled={!isTargetable}
                  className={`group relative flex items-center overflow-hidden rounded-md ${
                    isTargetable
                      ? "cursor-pointer"
                      : "cursor-default"
                  }`}
                  style={{
                    width: "clamp(80px, 12vw, 140px)",
                    height: "clamp(32px, 4.5vw, 52px)",
                    /* 3D cylindrical block effect */
                    background: `linear-gradient(180deg, ${style.bgLight} 0%, ${style.bg} 35%, ${style.bgDark} 100%)`,
                    boxShadow: isTargetable
                      ? `inset 0 2px 3px rgba(255,255,255,0.35),
                         inset 0 -3px 4px rgba(0,0,0,0.3),
                         inset -3px 0 6px rgba(0,0,0,0.15),
                         inset 3px 0 6px rgba(0,0,0,0.1),
                         0 0 12px rgba(255,200,80,0.4),
                         0 2px 4px rgba(0,0,0,0.4)`
                      : `inset 0 2px 3px rgba(255,255,255,0.35),
                         inset 0 -3px 4px rgba(0,0,0,0.3),
                         inset -3px 0 6px rgba(0,0,0,0.15),
                         inset 3px 0 6px rgba(0,0,0,0.1),
                         0 2px 4px rgba(0,0,0,0.4)`,
                    border: isTargetable
                      ? "2px solid rgba(255,200,80,0.7)"
                      : "1px solid rgba(0,0,0,0.25)",
                  }}
                  whileHover={
                    isTargetable
                      ? {
                          scale: 1.07,
                          boxShadow: `inset 0 2px 3px rgba(255,255,255,0.35),
                                      inset 0 -3px 4px rgba(0,0,0,0.3),
                                      0 0 20px rgba(255,200,80,0.5),
                                      0 4px 8px rgba(0,0,0,0.4)`,
                        }
                      : undefined
                  }
                >
                  {/* Tiki face SVG */}
                  <div
                    className="relative flex-shrink-0"
                    style={{
                      width: "clamp(24px, 3.5vw, 40px)",
                      height: "clamp(28px, 4vw, 44px)",
                      marginLeft: "clamp(2px, 0.3vw, 6px)",
                    }}
                  >
                    <TikiFace color={color} />
                  </div>

                  {/* Label */}
                  <span
                    className="flex-1 text-center font-bold uppercase tracking-[0.08em] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
                    style={{
                      fontSize: "clamp(7px, 1.1vw, 12px)",
                      color: "rgba(255,255,255,0.9)",
                    }}
                  >
                    {style.label}
                  </span>

                  {/* Position badge */}
                  <span
                    className="mr-1 flex-shrink-0 select-none font-mono font-bold"
                    style={{
                      fontSize: "clamp(6px, 0.8vw, 10px)",
                      color: "rgba(255,255,255,0.45)",
                    }}
                  >
                    #{idx + 1}
                  </span>

                  {/* Top highlight (cylindrical shine) */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 rounded-t-md"
                    style={{
                      height: "35%",
                      background: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 100%)",
                    }}
                  />

                  {/* Targetable pulse ring */}
                  {isTargetable && (
                    <div className="pointer-events-none absolute inset-0 rounded-md border-2 border-amber-200/0 transition-all duration-200 group-hover:border-amber-200/70" />
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom marker */}
      <div
        className="flex items-center justify-center select-none"
        style={{ fontSize: "clamp(7px, 1vw, 11px)" }}
      >
        <span className="font-bold uppercase tracking-[0.15em] text-amber-900/60">
          ▼ Bottom
        </span>
      </div>

      {/* Eliminated tikis */}
      {eliminatedTikis.length > 0 && (
        <div
          className="flex flex-col items-center"
          style={{ gap: "clamp(2px, 0.3vw, 4px)", marginTop: "clamp(4px, 0.5vw, 8px)" }}
        >
          <span
            className="font-bold uppercase tracking-[0.15em] text-red-800/50"
            style={{ fontSize: "clamp(6px, 0.8vw, 9px)" }}
          >
            Eliminated
          </span>
          <div className="flex gap-1">
            {eliminatedTikis.map((color) => {
              const style = TIKI_STYLES[color] || TIKI_STYLES.grey;
              return (
                <div
                  key={color}
                  className="flex items-center justify-center rounded opacity-50"
                  style={{
                    width: "clamp(16px, 2vw, 24px)",
                    height: "clamp(18px, 2.2vw, 28px)",
                    background: `linear-gradient(180deg, ${style.bgLight}, ${style.bgDark})`,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                  }}
                >
                  <span style={{ fontSize: "clamp(6px, 0.8vw, 10px)", color: "#1a1008", fontWeight: "bold" }}>
                    ✕
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
