import { io } from "socket.io-client";
import { SOCKET_URL } from "../config";

// The server works out who is connected from the token.
export const createSocket = () =>
  io(SOCKET_URL, {
    auth: (callback) => callback({ token: localStorage.getItem("token") }),
  });
