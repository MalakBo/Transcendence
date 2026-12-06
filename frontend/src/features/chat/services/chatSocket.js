import { io } from "socket.io-client";

export const socket = io({ // i delete "http://localhost:3000" here for https connection
    withCredentials: true,
    autoConnect: false,
});