// Socket.IO service for handling WebSocket connections
import { Server } from "socket.io";
import http from "http";
import qrcode from "qrcode";
import { getQRCode, isWhatsAppClientConnected } from "./whatsapp_service.js";

// Socket.io instance
let io = null;

// Initialize Socket.IO with an HTTP server
export function initializeSocketIO(server) {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
    path: "/api/socket_io",
    addTrailingSlash: false, // Critical fix for Next.js 13.3+ WebSocket issues
    transports: ["websocket", "polling"],
  });

  // Socket.IO connection handler
  io.on("connection", (socket) => {
    console.log("WebSocket client connected:", socket.id);

    // Handle QR code requests
    socket.on("requestQRCode", () => {
      console.log("QR code requested by client", socket.id);
      const qrCode = getQRCode();

      if (qrCode) {
        console.log("Sending QR code to client");
        socket.emit("qrCode", qrCode);

        // Also send QR code status
        socket.emit("qrCodeStatus", [
          {
            available: true,
            message: "QR code is available",
          },
        ]);
      } else {
        socket.emit("qrCodeStatus", [
          {
            available: false,
            message: "No QR code available",
          },
        ]);
      }
    });

    // Handle connection status requests
    socket.on("requestConnectionStatus", () => {
      console.log("Connection status requested by client", socket.id);
      const isConnected = isClientConnected();
      console.log(
        "WhatsApp connection status:",
        isConnected ? "Connected" : "Not connected"
      );

      socket.emit("connectionStatus", {
        connected: isConnected,
        timestamp: new Date().toISOString(),
      });
    });

    // Disconnect event
    socket.on("disconnect", () => {
      console.log("WebSocket client disconnected:", socket.id);
    });
  });

  return io;
}

// Get the Socket.IO instance
export function getIO() {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }
  return io;
}

// Function to check if WhatsApp client is connected
function isClientConnected() {
  return isWhatsAppClientConnected();
}

// Emit QR code to a specific socket client
export function emitQRCodeToSocket(socket, qrCode) {
  if (!socket) return;

  console.log(`Emitting QR code to WebSocket client: ${socket.id}`);

  // Emit text QR code
  socket.emit("qrCode", qrCode);

  // Also emit a status update
  socket.emit("qrCodeStatus", [
    {
      available: true,
      message: "QR code is available",
    },
  ]);
}

// Emit QR code to all connected clients
export function emitQRCode(qrCode) {
  if (!io) return;

  console.log("Emitting QR code to all WebSocket clients");

  // Emit text QR code
  io.emit("qrCode", qrCode);

  // Also emit a status update
  io.emit("qrCodeStatus", [
    {
      available: true,
      message: "QR code is available",
    },
  ]);
}

// Function to emit 'ready' event to all connected clients
export function emitReady() {
  if (io) {
    io.emit("ready");
  }
}

// Function to emit 'disconnected' event to all connected clients
export function emitDisconnected() {
  if (io) {
    io.emit("disconnected");
  }
}
