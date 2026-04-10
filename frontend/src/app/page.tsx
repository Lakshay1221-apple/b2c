"use client";

import { motion } from "framer-motion";
import { Orbitron } from "next/font/google";
import { useRouter } from "next/navigation";
import { memo } from "react";

import PrismaticBurst from "@/components/effects/PrismaticBurst";
import ShinyText from "@/components/effects/ShinyText";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

type LobbyCard = {
  player: string;
  token: string;
  position: number;
  status: string;
  artistTag: string;
  bidLabel: string;
  bidValue: string;
  characterVariant: "blue" | "spiky" | "mask" | "ape" | "hood";
  skinTone: string;
  hairTone: string;
  suitTone: string;
  eyeTone: string;
  gradient: string;
  border: string;
  sizeClass: string;
  baseRotate: number;
  baseTranslateY: number;
  opacityClass: string;
  zClass: string;
  glow: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  factionColor: string;
  energy: number;
  attack: number;
  defense: number;
};

type FounderPortrait = {
  name: string;
  variant: "blue" | "spiky" | "mask" | "ape";
  accent: string;
};

type HowToStep = {
  phase: string;
  window: string;
  state: "done" | "active" | "soon";
  icon: string;
  title: string;
  points: string[];
  color: "purple" | "blue" | "orange" | "green" | "pink";
};

const howToSteps: HowToStep[] = [
  {
    phase: "PHASE 1",
    window: "NOW",
    state: "done",
    icon: "✓",
    title: "ENTER THE GAME",
    points: [
      "Join with your token set in one shared stack.",
      "Only stack order determines what you can command.",
      "Lock your opening lane before rivals do.",
    ],
    color: "purple",
  },
  {
    phase: "PHASE 2",
    window: "TURN",
    state: "done",
    icon: "↻",
    title: "MAKE YOUR MOVE",
    points: [
      "Choose one action each turn.",
      "Move top tokens forward or reorder the stack.",
      "No top control means no tactical pressure.",
    ],
    color: "blue",
  },
  {
    phase: "PHASE 3",
    window: "MID",
    state: "active",
    icon: "⚡",
    title: "OUTSMART YOUR OPPONENTS",
    points: [
      "Push your own tokens while blocking rival plans.",
      "Reordering sets up your next two turns.",
      "Control tempo to deny comeback lines.",
    ],
    color: "orange",
  },
  {
    phase: "PHASE 4",
    window: "END",
    state: "soon",
    icon: "▲",
    title: "REACH THE TOP",
    points: [
      "Endgame triggers when turns expire or lanes close.",
      "Top final positions score the most points.",
      "Convert control into a clean win.",
    ],
    color: "green",
  },
  {
    phase: "PHASE 5",
    window: "MASTER",
    state: "soon",
    icon: "★",
    title: "MASTER THE GAME",
    points: [
      "Winning is not speed, it is sequence control.",
      "Read opponent intent before they commit.",
      "Predictive stack play beats brute aggression.",
    ],
    color: "pink",
  },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function timelineColorClasses(color: HowToStep["color"]) {
  if (color === "purple") {
    return {
      node: "from-violet-400 to-fuchsia-500 shadow-[0_0_24px_rgba(190,85,255,0.8)]",
      panel: "border-violet-200/45 bg-violet-400/12",
      title: "text-violet-200",
      edge: "before:bg-violet-300/80",
      line: "bg-violet-300/70",
    };
  }
  if (color === "blue") {
    return {
      node: "from-cyan-300 to-blue-500 shadow-[0_0_24px_rgba(73,194,255,0.8)]",
      panel: "border-cyan-200/45 bg-cyan-400/12",
      title: "text-cyan-200",
      edge: "before:bg-cyan-300/80",
      line: "bg-cyan-300/70",
    };
  }
  if (color === "orange") {
    return {
      node: "from-amber-300 to-orange-500 shadow-[0_0_24px_rgba(255,170,84,0.82)]",
      panel: "border-amber-200/45 bg-amber-400/12",
      title: "text-amber-200",
      edge: "before:bg-amber-300/80",
      line: "bg-amber-300/70",
    };
  }
  if (color === "green") {
    return {
      node: "from-lime-300 to-emerald-500 shadow-[0_0_24px_rgba(141,255,121,0.82)]",
      panel: "border-emerald-200/45 bg-emerald-400/12",
      title: "text-emerald-200",
      edge: "before:bg-emerald-300/80",
      line: "bg-emerald-300/70",
    };
  }

  return {
    node: "from-pink-300 to-fuchsia-500 shadow-[0_0_24px_rgba(255,132,220,0.82)]",
    panel: "border-pink-200/45 bg-pink-400/12",
    title: "text-pink-200",
    edge: "before:bg-pink-300/80",
    line: "bg-pink-300/70",
  };
}

const founderPortraits: FounderPortrait[] = [
  { name: "Nova", variant: "blue", accent: "from-[#7ddcff] to-[#3f80ff]" },
  { name: "Lakshay", variant: "spiky", accent: "from-[#a95fff] to-[#ff8f5a]" },
  { name: "Kira", variant: "mask", accent: "from-[#c9d8ff] to-[#ff86d1]" },
  { name: "Rhea", variant: "ape", accent: "from-[#ffcb69] to-[#54b861]" },
];

const cards: LobbyCard[] = [
  {
    player: "Nova",
    token: "Sentinel",
    position: 3,
    status: "Building",
    artistTag: "Artist",
    bidLabel: "Collection",
    bidValue: "Live",
    characterVariant: "blue",
    skinTone: "bg-[#7db6ff]",
    hairTone: "bg-[#2f68d8]",
    suitTone: "bg-[#1e3d93]",
    eyeTone: "bg-[#c7ecff]",
    gradient: "from-[#42d0ff]/80 via-[#2d87ff]/78 to-[#2237a8]/86",
    border: "border-cyan-200/35",
    sizeClass: "h-[220px] w-[150px] md:h-[260px] md:w-[180px]",
    baseRotate: -18,
    baseTranslateY: 46,
    opacityClass: "opacity-55",
    zClass: "z-10",
    glow: "shadow-[0_0_34px_rgba(101,214,255,0.35)]",
    rarity: "rare",
    factionColor: "#65d6ff",
    energy: 3,
    attack: 5,
    defense: 6,
  },
  {
    player: "Lakshay",
    token: "Alpha",
    position: 6,
    status: "Leading",
    artistTag: "Artist",
    bidLabel: "Feature",
    bidValue: "2.31 ETH",
    characterVariant: "spiky",
    skinTone: "bg-[#ffb37c]",
    hairTone: "bg-[#e95a3f]",
    suitTone: "bg-[#a53363]",
    eyeTone: "bg-[#fff2d7]",
    gradient: "from-[#8042ff]/88 via-[#cf3fbc]/84 to-[#ff8654]/90",
    border: "border-fuchsia-200/40",
    sizeClass: "h-[250px] w-[170px] md:h-[310px] md:w-[210px]",
    baseRotate: -11,
    baseTranslateY: 20,
    opacityClass: "opacity-85",
    zClass: "z-20",
    glow: "shadow-[0_0_44px_rgba(219,81,255,0.35)]",
    rarity: "epic",
    factionColor: "#e168ff",
    energy: 6,
    attack: 8,
    defense: 5,
  },
  {
    player: "Kira",
    token: "Vector",
    position: 4,
    status: "Tracking",
    artistTag: "Artist",
    bidLabel: "Feature Bid",
    bidValue: "2.17 ETH",
    characterVariant: "mask",
    skinTone: "bg-[#d6e2ff]",
    hairTone: "bg-[#7ca4f3]",
    suitTone: "bg-[#7b55b7]",
    eyeTone: "bg-[#f8fcff]",
    gradient: "from-[#cfd4ff]/72 via-[#a87ad9]/74 to-[#f07e53]/78",
    border: "border-cyan-100/45",
    sizeClass: "h-[280px] w-[190px] md:h-[350px] md:w-[235px]",
    baseRotate: 0,
    baseTranslateY: 0,
    opacityClass: "opacity-100",
    zClass: "z-30",
    glow: "shadow-[0_0_56px_rgba(189,149,255,0.45)]",
    rarity: "legendary",
    factionColor: "#9ee7ff",
    energy: 7,
    attack: 9,
    defense: 8,
  },
  {
    player: "Rhea",
    token: "Flux",
    position: 7,
    status: "Pressuring",
    artistTag: "Artist",
    bidLabel: "Collection",
    bidValue: "Live",
    characterVariant: "ape",
    skinTone: "bg-[#ffd27d]",
    hairTone: "bg-[#f2a613]",
    suitTone: "bg-[#4a9b56]",
    eyeTone: "bg-[#fff5d2]",
    gradient: "from-[#ffd06a]/82 via-[#f6b227]/84 to-[#44b56b]/82",
    border: "border-yellow-200/40",
    sizeClass: "h-[250px] w-[170px] md:h-[310px] md:w-[210px]",
    baseRotate: 11,
    baseTranslateY: 20,
    opacityClass: "opacity-85",
    zClass: "z-20",
    glow: "shadow-[0_0_46px_rgba(255,203,107,0.35)]",
    rarity: "epic",
    factionColor: "#ffd277",
    energy: 5,
    attack: 7,
    defense: 6,
  },
  {
    player: "Milo",
    token: "Orbit",
    position: 2,
    status: "Risking",
    artistTag: "Artist",
    bidLabel: "Collection",
    bidValue: "Live",
    characterVariant: "hood",
    skinTone: "bg-[#f1a8ff]",
    hairTone: "bg-[#ca68e8]",
    suitTone: "bg-[#7f45bd]",
    eyeTone: "bg-[#fff0ff]",
    gradient: "from-[#bf7aff]/80 via-[#e46acf]/82 to-[#7d56d6]/80",
    border: "border-violet-200/35",
    sizeClass: "h-[220px] w-[150px] md:h-[260px] md:w-[180px]",
    baseRotate: 18,
    baseTranslateY: 46,
    opacityClass: "opacity-55",
    zClass: "z-10",
    glow: "shadow-[0_0_34px_rgba(207,144,255,0.35)]",
    rarity: "rare",
    factionColor: "#d297ff",
    energy: 2,
    attack: 4,
    defense: 7,
  },
];

function rarityClasses(rarity: LobbyCard["rarity"]) {
  if (rarity === "legendary") return "border-amber-200/70 bg-amber-100/15 text-amber-100";
  if (rarity === "epic") return "border-fuchsia-200/60 bg-fuchsia-200/15 text-fuchsia-100";
  if (rarity === "rare") return "border-cyan-200/60 bg-cyan-200/15 text-cyan-100";
  return "border-slate-200/55 bg-slate-200/12 text-slate-100";
}

const CharacterArt = memo(function CharacterArt({ card }: { card: LobbyCard }) {
  if (card.characterVariant === "mask") {
    return (
      <div className="relative mx-auto h-[86%] w-[84%] rounded-[36%] bg-[radial-gradient(circle_at_35%_24%,#f8fdff_0%,#b8ebff_22%,#f5a9de_44%,#8a8dff_66%,#2d2a61_100%)] shadow-[0_18px_34px_rgba(0,0,0,0.34)]">
        <div className="absolute left-[22%] top-[36%] h-[5%] w-[24%] rounded-full bg-[#2f2f53]/70" />
        <div className="absolute right-[22%] top-[36%] h-[5%] w-[24%] rounded-full bg-[#2f2f53]/70" />
        <div className="absolute inset-x-[38%] top-[42%] h-[18%] rounded-full bg-[#6c709b]/55" />
        <div className="absolute inset-x-[23%] bottom-[16%] h-[12%] rounded-[40%] bg-[linear-gradient(180deg,#1f2642_0%,#6131a0_40%,#22384b_100%)] shadow-[0_8px_16px_rgba(0,0,0,0.32)]" />
      </div>
    );
  }

  if (card.characterVariant === "spiky") {
    return (
      <div className="relative mx-auto h-[86%] w-[84%]">
        <div className="absolute left-[16%] top-[3%] h-[36%] w-[68%] bg-[linear-gradient(180deg,#301426_0%,#e33650_60%,#12060d_100%)] [clip-path:polygon(50%_0%,63%_21%,88%_7%,74%_37%,96%_48%,66%_45%,58%_68%,43%_68%,35%_45%,5%_49%,28%_37%,12%_8%,37%_21%)]" />
        <div className={`absolute left-1/2 top-[18%] h-[52%] w-[61%] -translate-x-1/2 rounded-[42%] ${card.skinTone} shadow-[0_12px_20px_rgba(0,0,0,0.28)]`}>
          <div className="absolute left-[20%] top-[39%] h-[13%] w-[12%] rounded-full bg-[#fff8de]" />
          <div className="absolute right-[20%] top-[39%] h-[13%] w-[12%] rounded-full bg-[#fff8de]" />
          <div className="absolute inset-x-[33%] bottom-[15%] h-[10%] rounded-full bg-black/32" />
        </div>
        <div className={`absolute bottom-[2%] left-1/2 h-[34%] w-[74%] -translate-x-1/2 rounded-t-[50%] ${card.suitTone}`} />
      </div>
    );
  }

  if (card.characterVariant === "ape") {
    return (
      <div className="relative mx-auto h-[86%] w-[84%]">
        <div className={`absolute left-1/2 top-[16%] h-[54%] w-[66%] -translate-x-1/2 rounded-[44%] ${card.skinTone} shadow-[0_12px_20px_rgba(0,0,0,0.25)]`}>
          <div className="absolute left-[-7%] top-[10%] h-[20%] w-[16%] rounded-full bg-[#ffcf72]" />
          <div className="absolute right-[-7%] top-[10%] h-[20%] w-[16%] rounded-full bg-[#ffcf72]" />
          <div className="absolute inset-x-[16%] bottom-[12%] h-[24%] rounded-[40%] bg-[#7a3a17]/84" />
          <div className="absolute left-[23%] top-[42%] h-[11%] w-[10%] rounded-full bg-[#fff6d7]" />
          <div className="absolute right-[23%] top-[42%] h-[11%] w-[10%] rounded-full bg-[#fff6d7]" />
        </div>
        <div className="absolute left-[13%] top-[8%] h-[20%] w-[20%] rounded-[0_80%_20%_80%] bg-[#e6ba5f]" />
        <div className="absolute right-[13%] top-[8%] h-[20%] w-[20%] rounded-[80%_0_80%_20%] bg-[#e6ba5f]" />
        <div className={`absolute bottom-[2%] left-1/2 h-[31%] w-[74%] -translate-x-1/2 rounded-t-[52%] ${card.suitTone}`} />
      </div>
    );
  }

  if (card.characterVariant === "hood") {
    return (
      <div className="relative mx-auto h-[86%] w-[84%]">
        <div className="absolute left-1/2 top-[4%] h-[30%] w-[76%] -translate-x-1/2 rounded-[46%] bg-[#cc64e8]" />
        <div className="absolute left-1/2 top-[10%] h-[66%] w-[68%] -translate-x-1/2 rounded-[44%] bg-[#a140c4] shadow-[0_12px_20px_rgba(0,0,0,0.25)]">
          <div className={`absolute inset-x-[16%] top-[18%] h-[62%] rounded-[44%] ${card.skinTone}`}>
            <div className="absolute left-[20%] top-[39%] h-[12%] w-[12%] rounded-full bg-[#fff0ff]" />
            <div className="absolute right-[20%] top-[39%] h-[12%] w-[12%] rounded-full bg-[#fff0ff]" />
            <div className="absolute inset-x-[33%] bottom-[16%] h-[9%] rounded-full bg-black/30" />
          </div>
        </div>
        <div className={`absolute bottom-[2%] left-1/2 h-[30%] w-[76%] -translate-x-1/2 rounded-t-[52%] ${card.suitTone}`} />
      </div>
    );
  }

  return (
    <div className="relative mx-auto h-[86%] w-[84%]">
      <div className={`absolute left-1/2 top-[18%] h-[53%] w-[62%] -translate-x-1/2 rounded-[42%] ${card.skinTone} shadow-[0_12px_20px_rgba(0,0,0,0.28)]`}>
        <div className={`absolute left-[12%] top-[-8%] h-[35%] w-[76%] rounded-[55%] ${card.hairTone} shadow-[0_6px_12px_rgba(0,0,0,0.2)]`} />
        <div className={`absolute left-[20%] top-[40%] h-[12%] w-[12%] rounded-full ${card.eyeTone}`} />
        <div className={`absolute right-[20%] top-[40%] h-[12%] w-[12%] rounded-full ${card.eyeTone}`} />
        <div className="absolute inset-x-[34%] bottom-[18%] h-[8%] rounded-full bg-black/25" />
      </div>
      <div className={`absolute bottom-[2%] left-1/2 h-[38%] w-[74%] -translate-x-1/2 rounded-t-[48%] ${card.suitTone} shadow-[0_12px_16px_rgba(0,0,0,0.24)]`} />
      <div className="absolute inset-x-[18%] bottom-[0%] h-[10%] rounded-full bg-black/28 blur-[1px]" />
    </div>
  );
});

const FounderPortraitArt = memo(function FounderPortraitArt({ portrait }: { portrait: FounderPortrait }) {
  if (portrait.variant === "spiky") {
    return (
      <div className="relative h-full w-full rounded-xl bg-[linear-gradient(180deg,#2a1024_0%,#5f204a_44%,#1a1024_100%)]">
        <div className="absolute left-[24%] top-[10%] h-[23%] w-[52%] bg-[linear-gradient(180deg,#2c0813_0%,#cf2b47_66%,#12070c_100%)] [clip-path:polygon(50%_0%,65%_23%,90%_10%,75%_40%,95%_52%,65%_47%,56%_67%,44%_67%,35%_47%,5%_52%,25%_40%,10%_10%,35%_23%)]" />
        <div className="absolute left-1/2 top-[26%] h-[42%] w-[44%] -translate-x-1/2 rounded-[42%] bg-[#4a241f]">
          <div className="absolute left-[22%] top-[38%] h-[11%] w-[11%] rounded-full bg-[#f8f5d0]" />
          <div className="absolute right-[22%] top-[38%] h-[11%] w-[11%] rounded-full bg-[#f8f5d0]" />
          <div className="absolute inset-x-[33%] bottom-[18%] h-[9%] rounded-full bg-black/35" />
        </div>
        <div className="absolute left-1/2 bottom-[9%] h-[27%] w-[56%] -translate-x-1/2 rounded-t-[46%] bg-[#402339]" />
      </div>
    );
  }

  if (portrait.variant === "mask") {
    return (
      <div className="relative h-full w-full rounded-xl bg-[radial-gradient(circle_at_35%_24%,#f8fdff_0%,#b8ebff_20%,#f5a9de_42%,#8a8dff_64%,#2d2a61_100%)]">
        <div className="absolute left-[22%] top-[37%] h-[5%] w-[23%] rounded-full bg-[#2f2f53]/70" />
        <div className="absolute right-[22%] top-[37%] h-[5%] w-[23%] rounded-full bg-[#2f2f53]/70" />
        <div className="absolute inset-x-[38%] top-[43%] h-[16%] rounded-full bg-[#6c709b]/55" />
        <div className="absolute inset-x-[23%] bottom-[18%] h-[12%] rounded-[40%] bg-[linear-gradient(180deg,#1f2642_0%,#6131a0_40%,#22384b_100%)]" />
      </div>
    );
  }

  if (portrait.variant === "ape") {
    return (
      <div className="relative h-full w-full rounded-xl bg-[linear-gradient(180deg,#4a220f_0%,#2a1209_52%,#110805_100%)]">
        <div className="absolute left-1/2 top-[17%] h-[50%] w-[50%] -translate-x-1/2 rounded-[43%] bg-[#a0652f]">
          <div className="absolute left-[-7%] top-[11%] h-[19%] w-[16%] rounded-full bg-[#e7c37f]" />
          <div className="absolute right-[-7%] top-[11%] h-[19%] w-[16%] rounded-full bg-[#e7c37f]" />
          <div className="absolute left-[24%] top-[41%] h-[10%] w-[10%] rounded-full bg-[#fff0c3]" />
          <div className="absolute right-[24%] top-[41%] h-[10%] w-[10%] rounded-full bg-[#fff0c3]" />
          <div className="absolute inset-x-[18%] bottom-[13%] h-[22%] rounded-[40%] bg-[#5e2e12]/88" />
        </div>
        <div className="absolute left-[17%] top-[10%] h-[16%] w-[16%] rounded-[0_80%_30%_80%] bg-[#f4cb67]" />
        <div className="absolute right-[17%] top-[10%] h-[16%] w-[16%] rounded-[80%_0_80%_30%] bg-[#f4cb67]" />
        <div className="absolute left-1/2 bottom-[8%] h-[26%] w-[58%] -translate-x-1/2 rounded-t-[50%] bg-[#364a57]" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full rounded-xl bg-[linear-gradient(180deg,#b6e9ff_0%,#84b3ff_36%,#1f3d88_100%)]">
      <div className="absolute left-1/2 top-[16%] h-[50%] w-[46%] -translate-x-1/2 rounded-[42%] bg-[#7db6ff]">
        <div className="absolute left-[10%] top-[-8%] h-[31%] w-[78%] rounded-[54%] bg-[#2f68d8]" />
        <div className="absolute left-[22%] top-[40%] h-[11%] w-[11%] rounded-full bg-[#c7ecff]" />
        <div className="absolute right-[22%] top-[40%] h-[11%] w-[11%] rounded-full bg-[#c7ecff]" />
        <div className="absolute inset-x-[33%] bottom-[17%] h-[8%] rounded-full bg-black/30" />
      </div>
      <div className="absolute left-1/2 bottom-[7%] h-[27%] w-[58%] -translate-x-1/2 rounded-t-[50%] bg-[#1e3d93]" />
    </div>
  );
});

const HeroCard = memo(function HeroCard({ card, index }: { card: LobbyCard; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 70, scale: 0.84, rotate: card.baseRotate * 0.45 }}
      animate={{
        opacity: 1,
        y: card.baseTranslateY,
        scale: 1,
        rotate: card.baseRotate,
      }}
      transition={{ duration: 0.65, delay: 0.18 + index * 0.08, ease: "easeOut" }}
      whileHover={{ y: card.baseTranslateY - 10, scale: 1.03, filter: "brightness(1.12)" }}
      className={`relative ${card.sizeClass} ${card.opacityClass} ${card.zClass} ${card.glow} rounded-[1.65rem] border ${card.border} bg-black/34 p-2.5 backdrop-blur-md`}
    >
      <div className={`relative h-full w-full overflow-hidden rounded-[1.2rem] border border-white/20 bg-gradient-to-br ${card.gradient}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.34),transparent_32%),radial-gradient(circle_at_50%_86%,rgba(0,0,0,0.46),transparent_42%)]" />
        <div className="absolute inset-0 opacity-35 [background-image:repeating-linear-gradient(122deg,rgba(255,255,255,0.15)_0,rgba(255,255,255,0.15)_1px,transparent_1px,transparent_12px)]" />

        <div className="absolute left-1 top-1 bottom-1 w-[4px] rounded-full bg-white/20" />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <div className={`rounded-full border px-2 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.2em] ${rarityClasses(card.rarity)}`}>
            {card.rarity}
          </div>
          <div className="flex items-center gap-1 rounded-full bg-black/35 px-2 py-0.5">
            <span className="inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: card.factionColor }} />
            <span className="text-[0.52rem] font-bold uppercase tracking-[0.18em] text-white/85">{card.energy} EN</span>
          </div>
        </div>

        <div className="absolute inset-x-3 top-8 flex items-center justify-between text-[0.54rem] uppercase tracking-[0.2em] text-white/80 md:text-[0.6rem]">
          <span>{card.artistTag}</span>
          <span className="rounded-full bg-black/28 px-1.5 py-0.5 text-[0.5rem] tracking-[0.2em] text-white/80 md:text-[0.58rem]">{card.player}</span>
        </div>

        <div className="absolute inset-x-2 top-[14%] z-10 h-[58%] rounded-[1rem] bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.18),transparent_45%),radial-gradient(circle_at_50%_120%,rgba(0,0,0,0.35),transparent_42%)]">
          <CharacterArt card={card} />
        </div>

        <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/20 bg-black/56 px-3 py-2.5 text-[0.62rem] text-white/90 backdrop-blur-md md:text-xs">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="uppercase tracking-[0.26em] text-white/55">{card.bidLabel}</p>
              <p className="mt-1 text-sm font-extrabold leading-none text-white md:text-base">{card.token}</p>
              <p className="mt-1 uppercase tracking-[0.22em] text-white/72">{card.status}</p>
            </div>
            <div className="text-right">
              <p className="uppercase tracking-[0.26em] text-white/50">Move</p>
              <p className="mt-1 text-sm font-bold text-[#d9ff83] md:text-base">{card.bidValue}</p>
              <p className="mt-1 text-[0.55rem] uppercase tracking-[0.22em] text-white/58">P{card.position}</p>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="inline-flex min-w-[3.4rem] items-center justify-center rounded-md border border-rose-200/45 bg-rose-200/18 px-1.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-rose-100">
              ATK {card.attack}
            </span>
            <span className="inline-flex min-w-[3.4rem] items-center justify-center rounded-md border border-cyan-200/45 bg-cyan-200/18 px-1.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-cyan-100">
              DEF {card.defense}
            </span>
            <span className="text-[0.52rem] uppercase tracking-[0.18em] text-white/62">Token #{card.position}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default function LandingPage() {
  const router = useRouter();

  return (
    <main className="relative overflow-x-hidden text-white selection:bg-cyan-400/30">
      <section className="relative min-h-screen w-full bg-[#0b1230]">
        <div className="absolute inset-0 z-0">
          <PrismaticBurst
            animationType="rotate3d"
            intensity={3.9}
            speed={0.5}
            distort={5.6}
            paused={false}
            offset={{ x: 0, y: 0 }}
            hoverDampness={0.25}
            rayCount={0}
            mixBlendMode="lighten"
            colors={["#ff007a", "#4d3dff", "#ffffff"]}
            color0="#9141ac"
            color1="#e5a50a"
            color2="#1a5fb4"
          />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col items-center justify-between px-4 py-10 sm:px-6 lg:px-8">
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="mt-4 text-center"
          >
            <p className="mx-auto mb-4 max-w-3xl text-[0.62rem] font-semibold uppercase tracking-[0.52em] text-white/45 sm:text-[0.68rem]">
              The largest collection of nft arts among all marketplaces
            </p>
            <h1 className={`${orbitron.className} text-balance text-4xl font-black uppercase leading-[0.87] tracking-[0.02em] sm:text-5xl md:text-6xl lg:text-7xl`}>
              <ShinyText
                text="TIKI TOPPLE"
                speed={2}
                color="#d9dced"
                shineColor="#ffffff"
                spread={120}
                yoyo
                pauseOnHover
                className="block"
              />
              <span className="mt-1 block bg-gradient-to-r from-[#6a74ff] via-[#c851ff] to-[#ff7f5d] bg-clip-text text-transparent">
                MASTER THE STACK. CONTROL THE GAME.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-gray-400 sm:text-lg">
              A real-time multiplayer strategy game where every move reshapes the outcome.
            </p>
          </motion.header>

          <div className="relative mt-8 flex w-full flex-1 items-center justify-center">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300/20 blur-[100px]" />

            <div className="relative flex w-full max-w-6xl items-end justify-center gap-2 sm:gap-3 md:gap-4 lg:gap-5">
              {cards.map((card, index) => {
                const shouldHide = index === 0 || index === cards.length - 1;
                return (
                  <div key={`${card.player}-${card.token}`} className={shouldHide ? "hidden md:block" : "block"}>
                    <HeroCard card={card} index={index} />
                  </div>
                );
              })}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
            className="mb-8 mt-8"
          >
            <button
              type="button"
              onClick={() => router.push("/lobby")}
              className="rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-8 py-4 text-base font-semibold text-white shadow-[0_12px_34px_rgba(255,102,82,0.42)] transition-transform duration-200 hover:scale-105 active:scale-100"
            >
              Enter Arena
            </button>
          </motion.div>
        </div>
      </section>

      <section className="relative w-full px-4 sm:px-6 lg:px-8 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-200 via-orange-300 to-orange-500">
        {/* Grainient Background removed for Tropical Theme */}

        {/* Content Card */}
        <div className="relative z-10 mx-auto w-full max-w-7xl py-16 lg:py-24">
          <div className="mx-auto overflow-hidden rounded-3xl border border-white/30 bg-white/20 backdrop-blur-xl shadow-[0_20px_80px_rgba(0,0,0,0.2)]">
            <div className="flex flex-wrap items-center justify-center gap-3 border-b border-white/20 bg-white/10 px-4 py-4 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#8B4513] sm:gap-6 sm:px-8 sm:py-5 sm:text-xs">
              <span className="text-orange-500">✦</span>
              <span>LOBBY</span>
              <span className="text-orange-500">♦</span>
              <span>HOW TO PLAY</span>
              <span className="text-orange-500">♦</span>
              <span>ACTION CARDS</span>
              <span className="text-orange-500">♦</span>
              <span>SECRET GOALS</span>
              <span className="text-orange-500">♦</span>
              <span>LEADERBOARD</span>
              <span className="text-orange-500">✦</span>
            </div>

            <div className="grid grid-cols-1 gap-4 border-b border-white/20 px-5 py-8 sm:grid-cols-3 sm:gap-0 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0 }}
                viewport={{ once: true }}
                className="text-center sm:border-r sm:border-white/20"
              >
                <div className="mb-2 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-400/80 text-2xl shadow-inner backdrop-blur-sm">🗿</div>
                <p className="text-4xl font-black text-[#603010] md:text-5xl drop-shadow-sm">450K+</p>
                <p className="mt-2 text-sm font-bold text-[#8B4513]">Tikis Toppled</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-center sm:border-r sm:border-white/20"
              >
                <div className="mb-2 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/80 text-2xl shadow-inner backdrop-blur-sm">👥</div>
                <p className="text-4xl font-black text-[#603010] md:text-5xl drop-shadow-sm">12,000</p>
                <p className="mt-2 text-sm font-bold text-[#8B4513]">Active Players</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="mb-2 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400/80 text-2xl shadow-inner backdrop-blur-sm">🃏</div>
                <p className="text-4xl font-black text-[#603010] md:text-5xl drop-shadow-sm">9.8M</p>
                <p className="mt-2 text-sm font-bold text-[#8B4513]">Action Cards Played</p>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 gap-8 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-8 lg:py-12">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                viewport={{ once: true }}
              >
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.32em] text-orange-600/80 drop-shadow-sm">TIKI TOPPLE RULES</p>
                    <h2 className={`${orbitron.className} mt-2 text-4xl font-black uppercase leading-[0.96] tracking-[0.02em] text-[#603010] md:text-5xl drop-shadow-sm`}>
                      MASTER THE
                      <br />
                      <span className="text-orange-500 drop-shadow-sm">TOTEM STACK</span>
                    </h2>
                  </div>

                  <p className="max-w-xl text-base font-medium leading-7 text-[#5C4033]/90 drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                    Welcome to Tiki Topple! A fast-paced tactical board game where you use Action Cards to maneuver your secret Tikis to the top of the stack. Outsmart your opponents, use the &apos;Tiki Topple&apos; card to drop rivals to the bottom, and score points by keeping your totems alive!
                  </p>

                  <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white/30 backdrop-blur-md p-3 border border-white/40 shadow-sm">
                      <span className="text-2xl drop-shadow-sm">🌴</span>
                      <span className="text-sm font-black tracking-wide text-[#603010] drop-shadow-sm">Secret Goals: Protect your hidden lineup.</span>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl bg-white/30 backdrop-blur-md p-3 border border-white/40 shadow-sm">
                      <span className="text-2xl drop-shadow-sm">🔥</span>
                      <span className="text-sm font-black tracking-wide text-[#603010] drop-shadow-sm">Action Cards: Move up, drop down, or eliminate!</span>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full rounded-2xl bg-orange-500/90 backdrop-blur-sm border border-white/30 px-8 py-5 text-lg font-black uppercase tracking-[0.18em] text-white transition-all shadow-[0_8px_20px_rgba(255,100,0,0.3)] hover:shadow-[0_12px_25px_rgba(255,100,0,0.4)] hover:-translate-y-1 hover:bg-orange-400"
                      onClick={() => router.push("/lobby")}
                    >
                      ENTER THE ARENA
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                viewport={{ once: true }}
                className="relative flex flex-col items-center justify-center p-4"
              >
                <div className="relative w-full rounded-3xl border border-white/30 bg-white/20 backdrop-blur-xl p-6 shadow-[0_20px_80px_rgba(0,0,0,0.15)]">
                  <div className="relative grid grid-cols-2 gap-4">
                    {[
                      { name: "KAPU (Red)", color: "bg-red-500/80", face: "😠" },
                      { name: "MANA (Yellow)", color: "bg-yellow-400/80", face: "😁" },
                      { name: "LOKI (Green)", color: "bg-green-500/80", face: "😳" },
                      { name: "HUALI (Blue)", color: "bg-[#00BFFF]/80", face: "😎" }
                    ].map((tiki, idx) => (
                      <motion.div
                        key={tiki.name}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: idx * 0.1 }}
                        viewport={{ once: true }}
                        whileHover={{ y: -8 }}
                        className="group cursor-pointer rounded-2xl border border-white/30 bg-white/20 backdrop-blur-md p-1.5 transition-transform shadow-[0_10px_30px_rgba(0,0,0,0.15)] hover:bg-white/30"
                      >
                        <div
                          className={`flex h-32 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-white/40 to-white/10 ${tiki.color} shadow-inner md:h-40 border-b border-white/20`}
                        >
                          <span className="text-6xl drop-shadow-md transition-transform group-hover:scale-110">{tiki.face}</span>
                        </div>
                        <p className="mt-2 text-center text-xs font-black uppercase tracking-[0.1em] text-white drop-shadow-sm">
                          {tiki.name}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative w-full bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-200 via-orange-300 to-orange-500 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/30 bg-white/20 backdrop-blur-xl p-5 shadow-[0_20px_80px_rgba(0,0,0,0.15)] sm:p-8">
            <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="rounded-2xl border border-white/40 bg-white/30 p-6 backdrop-blur-md shadow-sm"
              >
                <h3 className={`${orbitron.className} text-xl font-black uppercase tracking-[0.08em] text-[#603010] sm:text-2xl drop-shadow-sm`}>
                  WHAT ARE TIKI TOPPLE STACKS?
                </h3>
                <p className="mt-3 max-w-xl text-base font-medium leading-7 text-[#5C4033]/90 drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                  Every move is about stack control. Read the top pieces, force repositioning, and plan two turns ahead to dominate the arena.
                </p>
                <button className="mt-6 rounded-xl border border-[#D2691E]/30 bg-orange-500/80 px-5 py-3 text-xs font-black uppercase tracking-[0.2em] text-white hover:bg-orange-400/90 shadow-sm backdrop-blur-sm transition-colors">
                  Join Our Community
                </button>
              </motion.article>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
                className="relative flex items-center justify-center"
              >
                <div className="grid grid-cols-2 gap-3">
                  {founderPortraits.slice(0, 2).map((portrait, idx) => (
                    <div
                      key={portrait.name}
                      className={`relative h-28 w-28 overflow-hidden rounded-2xl border border-white/40 bg-white/30 backdrop-blur-md p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.15)] sm:h-32 sm:w-32 hover:scale-105 transition-transform ${idx === 0 ? "rotate-[-4deg]" : "rotate-[5deg]"}`}
                    >
                      <FounderPortraitArt portrait={portrait} />
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <h2 className={`${orbitron.className} relative mt-12 text-center text-3xl font-black uppercase tracking-[0.1em] text-[#603010] sm:text-4xl drop-shadow-sm`}>
              HOW TO PLAY
            </h2>

            <div className="relative mt-10 pb-4">
              <div className="pointer-events-none absolute left-1/2 top-4 hidden h-[calc(100%-2rem)] w-[4px] -translate-x-1/2 rounded-full bg-white/40 shadow-[0_0_15px_rgba(255,255,255,0.5)] md:block" />

              <div className="space-y-8 md:space-y-10">
                {howToSteps.map((step, index) => {
                  const isLeft = index % 2 === 0;

                  return (
                    <motion.div
                      key={step.phase}
                      initial={{ opacity: 0, y: 26 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.42, delay: index * 0.05, ease: "easeOut" }}
                      className="relative grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-6"
                    >
                      <article
                        className={`relative rounded-2xl border border-white/40 bg-white/30 backdrop-blur-md p-5 shadow-sm before:absolute before:top-1/2 before:hidden before:h-[2px] before:w-7 before:-translate-y-1/2 md:before:block before:bg-white/40 ${isLeft ? "md:order-1 md:before:-right-7" : "md:order-3 md:before:-left-7"}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[0.63rem] font-black uppercase tracking-[0.18em] text-[#603010] drop-shadow-sm">
                            {step.phase}
                          </p>
                        </div>
                        <h3 className={`mt-2 text-sm font-black uppercase tracking-[0.12em] text-[#8B4513] drop-shadow-sm`}>{step.title}</h3>
                        <ul className="mt-2 space-y-1 text-sm font-bold leading-5 text-[#5C4033]/90 drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                          {step.points.map((point) => (
                            <li key={point}>• {point}</li>
                          ))}
                        </ul>
                      </article>

                      <div className="relative mx-auto md:order-2">
                        <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 blur-md" />
                        <div className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/30 backdrop-blur-xl border border-white/50 text-2xl shadow-sm`}>
                          {step.icon}
                        </div>
                      </div>

                      <div className={isLeft ? "hidden md:block" : "hidden md:block md:order-1"} />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
