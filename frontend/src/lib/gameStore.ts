'use client';

import { create } from 'zustand';
import {
  connectSocket,
  emitCreateRoom,
  emitJoinRoom,
  emitLeaveRoom,
  emitNextRound,
  emitPlayCard,
  emitReconnectSession,
  emitSetRounds,
  emitStartGame,
  getSocket,
} from './socket';

let socketInitialized = false;

// ─── Types ───────────────────────────────────────────────────────

export interface PlayerInfo {
  id: string;
  name: string;
  pawnColor?: string;
  score?: number;
  handCount?: number;
}

export interface BoardState {
  tikiColumn: string[];
  eliminatedTikis: string[];
}

export interface AnimationData {
  actionType: string;
  tikiColor: string;
  fromIndex: number;
  toIndex: number;
  newIndex?: number;
}

export interface RoundScore {
  playerId: string;
  name: string;
  pawnColor: string;
  pointsEarned: number;
  totalScore: number;
  secretObjective: string[];
  breakdown: {
    color: string;
    rank: number;
    position: number | null;
    points: number;
  }[];
}

export interface GameOverData {
  winners: { id: string; name: string; pawnColor: string; score: number }[];
  finalScores: { id: string; name: string; pawnColor: string; score: number }[];
}

export type GameStatus = 'idle' | 'lobby' | 'playing' | 'round_end' | 'game_over';

export interface GameStore {
  // Connection
  connected: boolean;
  playerId: string | null;
  playerName: string;

  // Room
  roomId: string | null;
  players: PlayerInfo[];
  isHost: boolean;
  hostId: string | null;
  totalRounds: number;

  // Game
  status: GameStatus;
  board: BoardState;
  currentTurnIndex: number;
  roundNumber: number;
  hand: string[];
  secretObjective: string[];

  // Card play state
  selectedCard: string | null;
  isMyTurn: boolean;

  // Animation
  pendingAnimation: AnimationData | null;

  // Round end / Game over
  roundScores: RoundScore[] | null;
  gameOverData: GameOverData | null;

  // Reconnect
  waitingForReconnect: { playerId: string; playerName: string } | null;

  // Error
  error: string | null;

  // Actions
  setPlayerName: (name: string) => void;
  createRoom: (rounds?: number) => void;
  joinRoom: (roomId: string) => void;
  startGame: () => void;
  playCard: (cardId: string, targetTikiColor?: string) => void;
  selectCard: (cardId: string | null) => void;
  setRounds: (rounds: number) => void;
  nextRound: () => void;
  leaveRoom: () => void;
  clearError: () => void;
  initSocket: () => void;
  cleanup: () => void;
}

// ─── Store ───────────────────────────────────────────────────────

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  connected: false,
  playerId: null,
  playerName: '',
  roomId: null,
  players: [],
  isHost: false,
  hostId: null,
  totalRounds: 3,
  status: 'idle',
  board: { tikiColumn: [], eliminatedTikis: [] },
  currentTurnIndex: 0,
  roundNumber: 1,
  hand: [],
  secretObjective: [],
  selectedCard: null,
  isMyTurn: false,
  pendingAnimation: null,
  roundScores: null,
  gameOverData: null,
  waitingForReconnect: null,
  error: null,

  // ─── Actions ─────────────────────────────────────────────────

  setPlayerName: (name) => set({ playerName: name }),

  createRoom: (rounds) => {
    const { playerName } = get();
    emitCreateRoom(playerName || 'Player', rounds);
  },

  joinRoom: (roomId) => {
    const { playerName } = get();
    emitJoinRoom(roomId, playerName || 'Player');
  },

  startGame: () => {
    const { roomId } = get();
    if (roomId) emitStartGame(roomId);
  },

  playCard: (cardId, targetTikiColor) => {
    const { roomId } = get();
    if (roomId) {
      emitPlayCard(roomId, cardId, targetTikiColor);
      set({ selectedCard: null });
    }
  },

  selectCard: (cardId) => set({ selectedCard: cardId }),

  setRounds: (rounds) => {
    const { roomId } = get();
    if (roomId) emitSetRounds(roomId, rounds);
  },

  nextRound: () => {
    const { roomId } = get();
    if (roomId) {
      emitNextRound(roomId);
      set({ roundScores: null });
    }
  },

  leaveRoom: () => {
    const { roomId } = get();
    if (roomId) emitLeaveRoom(roomId);
    set({
      roomId: null,
      players: [],
      isHost: false,
      hostId: null,
      status: 'idle',
      board: { tikiColumn: [], eliminatedTikis: [] },
      hand: [],
      secretObjective: [],
      selectedCard: null,
      roundScores: null,
      gameOverData: null,
    });
  },

  clearError: () => set({ error: null }),

  // ─── Socket initialization ──────────────────────────────────

  initSocket: () => {
    const socket = connectSocket();

    if (socketInitialized) {
      const { roomId, playerName } = get();
      if (roomId && playerName.trim()) {
        emitReconnectSession(roomId, playerName.trim());
      }
      return;
    }

    socketInitialized = true;

    socket.removeAllListeners();

    socket.on('connect', () => {
      set({ connected: true, playerId: socket.id || null });

      const { roomId, playerName } = get();
      if (roomId && playerName.trim()) {
        emitReconnectSession(roomId, playerName.trim());
      }
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });

    // ── Room events ──────────────────────────────────────────
    socket.on('ROOM_CREATED', (data) => {
      set({
        roomId: data.roomId,
        players: data.players,
        isHost: true,
        hostId: data.hostId,
        totalRounds: data.totalRounds,
        status: 'lobby',
      });
    });

    socket.on('PLAYER_JOINED', (data) => {
      set({
        roomId: data.roomId,
        players: data.players,
        hostId: data.hostId,
        totalRounds: data.totalRounds,
        status: 'lobby',
        isHost: get().playerId === data.hostId,
      });
    });

    socket.on('PLAYER_LEFT', (data) => {
      set({
        players: data.players,
        hostId: data.hostId,
        isHost: get().playerId === data.hostId,
      });
    });

    socket.on('SETTINGS_UPDATED', (data) => {
      set({ totalRounds: data.totalRounds });
    });

    // ── Game events ──────────────────────────────────────────
    socket.on('GAME_STATE_UPDATE', (data) => {
      const myId = get().playerId;
      const turnPlayerId = data.players[data.currentTurnIndex]?.id;
      set({
        status: data.status === 'game_over' ? 'game_over' :
          data.status === 'round_end' ? 'round_end' : 'playing',
        board: data.board,
        currentTurnIndex: data.currentTurnIndex,
        roundNumber: data.roundNumber,
        players: data.players,
        isMyTurn: turnPlayerId === myId,
      });
    });

    socket.on('PRIVATE_DATA', (data) => {
      set({
        hand: data.hand,
        secretObjective: data.secretObjective,
      });
    });

    socket.on('ANIMATE_ACTION', (data) => {
      set({ pendingAnimation: data });
      // Clear animation after it plays
      setTimeout(() => {
        set({ pendingAnimation: null });
      }, 700);
    });

    socket.on('ROUND_OVER', (data) => {
      set({
        roundScores: data.scores,
        status: 'round_end',
      });
    });

    socket.on('GAME_OVER', (data) => {
      set({
        gameOverData: data,
        status: 'game_over',
      });
    });

    socket.on('WAITING_FOR_RECONNECT', (data) => {
      set({
        waitingForReconnect: {
          playerId: data.playerId,
          playerName: data.playerName,
        },
      });
    });

    socket.on('RECONNECT_RESOLVED', () => {
      set({ waitingForReconnect: null });
    });

    // ── Errors ───────────────────────────────────────────────
    socket.on('ERROR', (data) => {
      set({ error: data.message });
      setTimeout(() => set({ error: null }), 4000);
    });

    socket.on('ERROR_INVALID_MOVE', (data) => {
      set({ error: data.message });
      setTimeout(() => set({ error: null }), 3000);
    });
  },

  cleanup: () => {
    const socket = getSocket();
    socket.removeAllListeners();
    socket.disconnect();
    socketInitialized = false;
    set({
      connected: false,
      playerId: null,
      roomId: null,
      players: [],
      status: 'idle',
    });
  },
}));
