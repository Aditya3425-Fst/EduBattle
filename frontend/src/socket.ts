import { io } from "socket.io-client";

const SOCKET_URL =
  window.location.port === "5173" ? "http://localhost:3001" : window.location.origin;

export function createSocket() {
  return io(SOCKET_URL, { transports: ["websocket", "polling"], autoConnect: true });
}

export type Socket = ReturnType<typeof createSocket>;

let gameSocket: Socket | null = null;

export function setGameSocket(s: Socket) {
  gameSocket = s;
}

export function getGameSocket(): Socket | null {
  return gameSocket;
}
