import { io } from "socket.io-client";
import { serverUrl } from "./App";

let socket = null;

export const initializeSocket = (userId) => {
    if (!socket) {
        socket = io(serverUrl, {
            withCredentials: true,
        });

        socket.on("connect", () => {
            console.log("Connected:", socket.id);

            if (userId) {
                socket.emit("identity", { userId });
            }
        });
    }

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};