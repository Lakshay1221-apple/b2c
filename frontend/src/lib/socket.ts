'use client';

import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
}

export function connectSocket(): Socket {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
  }
  return s;
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect();
  }
}

// ─── Type-safe event emitters ────────────────────────────────────

export function emitCreateRoom(playerName: string, totalRounds?: number): void {
  getSocket().emit('CREATE_ROOM', { playerName, totalRounds });
}

export function emitJoinRoom(roomId: string, playerName: string): void {
  getSocket().emit('JOIN_ROOM', { roomId: roomId.toUpperCase(), playerName });
}

export function emitReconnectSession(roomId: string, playerName: string): void {
  getSocket().emit('RECONNECT_SESSION', { roomId: roomId.toUpperCase(), playerName });
}

export function emitStartGame(roomId: string): void {
  getSocket().emit('START_GAME', { roomId });
}

export function emitPlayCard(roomId: string, cardId: string, targetTikiColor?: string): void {
  getSocket().emit('PLAY_CARD', { roomId, cardId, targetTikiColor });
}

export function emitSetRounds(roomId: string, rounds: number): void {
  getSocket().emit('SET_ROUNDS', { roomId, rounds });
}

export function emitNextRound(roomId: string): void {
  getSocket().emit('NEXT_ROUND', { roomId });
}

export function emitLeaveRoom(roomId: string): void {
  getSocket().emit('LEAVE_ROOM', { roomId });
}
